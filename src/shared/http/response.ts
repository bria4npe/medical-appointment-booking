import { APIGatewayProxyResult } from "aws-lambda";
import { DomainError } from "../errors/domain-error";

const CORS_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

export function ok(body: unknown, statusCode = 200): APIGatewayProxyResult {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(body),
  };
}

export function html(body: string, statusCode = 200): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      "Content-Type": "text/html",
      "Access-Control-Allow-Origin": "*",
    },
    body,
  };
}

export function errorResponse(error: unknown): APIGatewayProxyResult {
  if (error instanceof DomainError) {
    return {
      statusCode: error.statusCode,
      headers: CORS_HEADERS,
      body: JSON.stringify({ message: error.message }),
    };
  }

  console.error("Error no controlado:", error);
  return {
    statusCode: 500,
    headers: CORS_HEADERS,
    body: JSON.stringify({ message: "Error interno del servidor." }),
  };
}
