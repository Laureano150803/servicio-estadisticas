provider "aws" {
  region = "us-east-1"
}

# --- TABLA DYNAMODB PARA CLICS ---
resource "aws_dynamodb_table" "clicks_table" {
  name         = "ClicksTable"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "urlId"
  range_key    = "timestamp" # Sort key para poder filtrar por fechas si escalaramos

  attribute {
    name = "urlId"
    type = "S"
  }
  attribute {
    name = "timestamp"
    type = "S"
  }
}

# --- ROL Y PERMISOS PARA LA LAMBDA ---
resource "aws_iam_role" "lambda_role" {
  name = "modulo3_stats_role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_logs" {
  role       = aws_iam_role.lambda_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# Permiso específico para consultar (Query) en DynamoDB
resource "aws_iam_role_policy" "dynamodb_query_policy" {
  name = "dynamodb_query_policy"
  role = aws_iam_role.lambda_role.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:Query",
        "dynamodb:Scan"
      ]
      Resource = aws_dynamodb_table.clicks_table.arn
    }]
  })
}

# --- LAMBDA FUNCTION ---
resource "aws_lambda_function" "stats_lambda" {
  function_name    = "modulo3-stats-url"
  role             = aws_iam_role.lambda_role.arn
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  filename         = "deploy.zip"
  source_code_hash = filebase64sha256("deploy.zip")
  timeout          = 10

  environment {
    variables = {
      CLICKS_TABLE_NAME = aws_dynamodb_table.clicks_table.name
    }
  }
}

# --- API GATEWAY ---
resource "aws_apigatewayv2_api" "api" {
  name          = "stats-api"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_integration" "lambda_integration" {
  api_id           = aws_apigatewayv2_api.api.id
  integration_type = "AWS_PROXY"
  integration_uri  = aws_lambda_function.stats_lambda.invoke_arn
}

# RUTA CORRECTA: GET /stats/{codigo}
resource "aws_apigatewayv2_route" "route" {
  api_id    = aws_apigatewayv2_api.api.id
  route_key = "GET /stats/{codigo}"
  target    = "integrations/${aws_apigatewayv2_integration.lambda_integration.id}"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.api.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_lambda_permission" "api_gw" {
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.stats_lambda.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.api.execution_arn}/*/*"
}

# --- URL DE SALIDA ---
output "api_endpoint" {
  value       = aws_apigatewayv2_api.api.api_endpoint
  description = "Añade /stats/TU_CODIGO al final. Opcional: /stats/TU_CODIGO?fecha=2026-05-19"
}