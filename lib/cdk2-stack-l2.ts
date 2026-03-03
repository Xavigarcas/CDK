import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';

export class Cdk2Stack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ─── 1. Lambda GET /hello ─────────────────────────────────────────────────
    const helloFn = new lambda.Function(this, 'HelloFunction', {
      functionName: 'hello-handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
exports.handler = async () => ({
  statusCode: 200,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'Hello from CDK L2!' }),
});`),
    });

    // ─── 2. Lambda PUT /hello — saluda por nombre ─────────────────────────────
    const greetFn = new lambda.Function(this, 'GreetFunction', {
      functionName: 'greet-handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
exports.handler = async (event) => {
  let name = 'desconocido';
  try {
    const body = JSON.parse(event.body || '{}');
    if (body.name) name = body.name;
  } catch (_) {}
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: '¡Hola, ' + name + '!' }),
  };
};`),
    });

    // ─── 3. REST API ──────────────────────────────────────────────────────────
    const api = new apigateway.RestApi(this, 'HelloRestApi', {
      restApiName: 'HelloApi',
      description: 'API REST desplegada con constructores L2',
      deployOptions: {
        stageName: 'produc',
      },
    });

    // ─── 4. Recurso /hello + métodos GET y PUT ────────────────────────────────
    const helloResource = api.root.addResource('hello');

    helloResource.addMethod('GET', new apigateway.LambdaIntegration(helloFn));
    helloResource.addMethod('PUT', new apigateway.LambdaIntegration(greetFn));

    // ─── 5. Outputs ───────────────────────────────────────────────────────────
    new cdk.CfnOutput(this, 'HelloEndpoint', {
      description: 'GET  → curl <URL>',
      value: api.urlForPath('/hello'),
    });

    new cdk.CfnOutput(this, 'GreetEndpoint', {
      description: "PUT  → curl -X PUT <URL> -d '{\"name\":\"Tu Nombre\"}'",
      value: api.urlForPath('/hello'),
    });
  }
}