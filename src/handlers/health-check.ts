import { APIGatewayProxyResult } from "aws-lambda";
import { ok } from "../shared/http/response";

export const handler = async (): Promise<APIGatewayProxyResult> => {
  return ok({ status: "ok" });
};
