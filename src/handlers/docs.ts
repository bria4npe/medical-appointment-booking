import { APIGatewayProxyResult } from "aws-lambda";
import { html } from "../shared/http/response";

const SWAGGER_UI_HTML = `<!DOCTYPE html>
<html>
  <head>
    <title>Medical Appointment Booking API - Docs</title>
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css"
    />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = () => {
        window.ui = SwaggerUIBundle({
          url: "./docs/openapi.json",
          dom_id: "#swagger-ui",
        });
      };
    </script>
  </body>
</html>
`;

export const handler = async (): Promise<APIGatewayProxyResult> => {
  return html(SWAGGER_UI_HTML);
};
