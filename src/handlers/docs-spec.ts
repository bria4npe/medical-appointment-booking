import { APIGatewayProxyResult } from "aws-lambda";
import { openApiSpec } from "../docs/openapi-spec";
import { ok } from "../shared/http/response";

export const handler = async (): Promise<APIGatewayProxyResult> => {
  return ok(openApiSpec);
};
