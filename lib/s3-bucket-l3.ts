import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';

export class S3BucketL3 extends Construct {
  public readonly bucket: cdk.aws_s3.Bucket;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.bucket = new cdk.aws_s3.Bucket(this, 'Bucket', {
      versioned: true,
      encryption: cdk.aws_s3.BucketEncryption.S3_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });
  }
}
