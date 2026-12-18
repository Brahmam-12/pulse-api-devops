terraform {
  required_version = ">=1.4"
  required_providers {
    aws = {
      version = ">=5.0"
      source  = "hashicorp/aws"
    }
  }
}

provider "aws" {
    region = "ap-south-1"
}

variable "github_repo" {
  type = string
  default = "Brahmam-12/pulse-api-devops"
}

module "ecr" {
  for_each = toset(["pulse-api", "pulse-worker"])
  source   = "terraform-aws-modules/ecr/aws"

  repository_name = each.value

  repository_read_write_access_arns = [aws_iam_role.github_actions_ecr.arn]
  repository_lifecycle_policy = jsonencode({
    rules = [
      {
        rulePriority = 1,
        description  = "Keep last 30 images",
        selection = {
          tagStatus     = "any",
          countType     = "imageCountMoreThan",
          countNumber   = 30
        },
        action = {
          type = "expire"
        }
      }
    ]
  })

  tags = {
    Terraform   = "true"
    Environment = "dev"
  }
}

resource "aws_iam_policy" "ecr_push" {
  name = "ecr-push-pull-policy"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "GetAuthorizationToken"
        Effect = "Allow"
        Action = ["ecr:GetAuthorizationToken"]
        Resource = "*"
      }
    ]
  })
}

resource "aws_iam_openid_connect_provider" "github" {
    url = "https://token.actions.githubusercontent.com"
    client_id_list = [ "sts.amazonaws.com" ]
}

resource "aws_iam_role" "github_actions_ecr" {
    name = "github-actions-ecr-push-role"
    assume_role_policy = jsonencode({
        Version = "2012-10-17"
        Statement = [
            {
                Effect= "Allow"
                Principal = {
                    Federated = aws_iam_openid_connect_provider.github.arn
                }
                Action = "sts:AssumeRoleWithWebIdentity"
                Condition = {
                    StringEquals = {
                        "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
                        "token.actions.githubusercontent.com:sub" = "repo:${var.github_repo}:ref:refs/heads/main"
                    }
                }
            }
        ]
    })
}

resource "aws_iam_role_policy_attachment" "name" {
  role = aws_iam_role.github_actions_ecr.name
  policy_arn = aws_iam_policy.ecr_push.arn
}



output "role_arn" {
    value = aws_iam_role.github_actions_ecr.arn
}