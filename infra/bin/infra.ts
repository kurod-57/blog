import * as cdk from 'aws-cdk-lib';
import { DnsStack } from '../lib/dns-stack.js';
import { SiteStack } from '../lib/site-stack.js';

const app = new cdk.App();

const domainName: string = app.node.getContext('domainName');
const githubRepo: string = app.node.tryGetContext('githubRepo') ?? '';
const githubSubPrefix: string = app.node.tryGetContext('githubSubPrefix') ?? '';

// Route 53 はグローバル、ACM(CloudFront用)は us-east-1 必須のため、
// スタック間参照をシンプルにするため両方 us-east-1 に置く。
// アカウント ID は公開リポジトリに書かず、--profile で渡した認証情報から解決する。
const env = { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-1' };

const dns = new DnsStack(app, 'BlogDnsStack', { env, domainName });

// githubRepo (owner/name) が決まるまで SiteStack は作らない
if (githubRepo) {
  if (!githubSubPrefix) throw new Error('context githubSubPrefix が未設定です');
  new SiteStack(app, 'BlogSiteStack', {
    env,
    domainName,
    hostedZone: dns.hostedZone,
    githubRepo,
    githubSubPrefix,
  });
}

cdk.Tags.of(app).add('Project', 'blog');
