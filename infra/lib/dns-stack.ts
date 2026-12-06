import * as cdk from 'aws-cdk-lib';
import * as route53 from 'aws-cdk-lib/aws-route53';
import { Construct } from 'constructs';

export interface DnsStackProps extends cdk.StackProps {
  domainName: string;
}

/**
 * blog.kurod.net のホストゾーン。
 * 親 kurod.net (ルートアカウント) から NS レコードで委任する。
 */
export class DnsStack extends cdk.Stack {
  public readonly hostedZone: route53.IHostedZone;

  constructor(scope: Construct, id: string, props: DnsStackProps) {
    super(scope, id, props);

    const zone = new route53.PublicHostedZone(this, 'Zone', {
      zoneName: props.domainName,
      comment: 'Personal blog (delegated from kurod.net)',
    });
    zone.applyRemovalPolicy(cdk.RemovalPolicy.RETAIN);
    this.hostedZone = zone;

    new cdk.CfnOutput(this, 'HostedZoneId', { value: zone.hostedZoneId });
    new cdk.CfnOutput(this, 'NameServers', {
      value: cdk.Fn.join(',', zone.hostedZoneNameServers!),
    });
  }
}
