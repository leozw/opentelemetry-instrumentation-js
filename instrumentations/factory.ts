/*
 * Copyright The OpenTelemetry Authors
 * SPDX-License-Identifier: Apache-2.0
 * Factory adapted from @opentelemetry/auto-instrumentations-node 0.81.2;
 * cloud resource detection is not used by the SDK.
 */
import { diag } from '@opentelemetry/api';
import type { Instrumentation, InstrumentationConfig } from '@opentelemetry/instrumentation';
import instrumentation_amqplib_1 = require('@opentelemetry/instrumentation-amqplib');
import instrumentation_aws_lambda_1 = require('@opentelemetry/instrumentation-aws-lambda');
import instrumentation_aws_sdk_1 = require('@opentelemetry/instrumentation-aws-sdk');
import instrumentation_bunyan_1 = require('@opentelemetry/instrumentation-bunyan');
import instrumentation_cassandra_driver_1 = require('@opentelemetry/instrumentation-cassandra-driver');
import instrumentation_connect_1 = require('@opentelemetry/instrumentation-connect');
import instrumentation_cucumber_1 = require('@opentelemetry/instrumentation-cucumber');
import instrumentation_dataloader_1 = require('@opentelemetry/instrumentation-dataloader');
import instrumentation_dns_1 = require('@opentelemetry/instrumentation-dns');
import instrumentation_express_1 = require('@opentelemetry/instrumentation-express');
import instrumentation_fs_1 = require('@opentelemetry/instrumentation-fs');
import instrumentation_generic_pool_1 = require('@opentelemetry/instrumentation-generic-pool');
import instrumentation_graphql_1 = require('@opentelemetry/instrumentation-graphql');
import instrumentation_grpc_1 = require('@opentelemetry/instrumentation-grpc');
import instrumentation_hapi_1 = require('@opentelemetry/instrumentation-hapi');
import instrumentation_host_metrics_1 = require('@opentelemetry/instrumentation-host-metrics');
import instrumentation_http_1 = require('@opentelemetry/instrumentation-http');
import instrumentation_ioredis_1 = require('@opentelemetry/instrumentation-ioredis');
import instrumentation_kafkajs_1 = require('@opentelemetry/instrumentation-kafkajs');
import instrumentation_knex_1 = require('@opentelemetry/instrumentation-knex');
import instrumentation_koa_1 = require('@opentelemetry/instrumentation-koa');
import instrumentation_lru_memoizer_1 = require('@opentelemetry/instrumentation-lru-memoizer');
import instrumentation_memcached_1 = require('@opentelemetry/instrumentation-memcached');
import instrumentation_mongodb_1 = require('@opentelemetry/instrumentation-mongodb');
import instrumentation_mongoose_1 = require('@opentelemetry/instrumentation-mongoose');
import instrumentation_mysql2_1 = require('@opentelemetry/instrumentation-mysql2');
import instrumentation_mysql_1 = require('@opentelemetry/instrumentation-mysql');
import instrumentation_nestjs_core_1 = require('@opentelemetry/instrumentation-nestjs-core');
import instrumentation_net_1 = require('@opentelemetry/instrumentation-net');
import instrumentation_openai_1 = require('@opentelemetry/instrumentation-openai');
import instrumentation_oracledb_1 = require('@opentelemetry/instrumentation-oracledb');
import instrumentation_pg_1 = require('@opentelemetry/instrumentation-pg');
import instrumentation_pino_1 = require('@opentelemetry/instrumentation-pino');
import instrumentation_redis_1 = require('@opentelemetry/instrumentation-redis');
import instrumentation_restify_1 = require('@opentelemetry/instrumentation-restify');
import instrumentation_router_1 = require('@opentelemetry/instrumentation-router');
import instrumentation_runtime_node_1 = require('@opentelemetry/instrumentation-runtime-node');
import instrumentation_socket_io_1 = require('@opentelemetry/instrumentation-socket.io');
import instrumentation_tedious_1 = require('@opentelemetry/instrumentation-tedious');
import instrumentation_undici_1 = require('@opentelemetry/instrumentation-undici');
import instrumentation_winston_1 = require('@opentelemetry/instrumentation-winston');

const instrumentations: Record<string, new (config?: InstrumentationConfig) => Instrumentation> = {
  '@opentelemetry/instrumentation-amqplib': instrumentation_amqplib_1.AmqplibInstrumentation,
  '@opentelemetry/instrumentation-aws-lambda': instrumentation_aws_lambda_1.AwsLambdaInstrumentation,
  '@opentelemetry/instrumentation-aws-sdk': instrumentation_aws_sdk_1.AwsInstrumentation,
  '@opentelemetry/instrumentation-bunyan': instrumentation_bunyan_1.BunyanInstrumentation,
  '@opentelemetry/instrumentation-cassandra-driver': instrumentation_cassandra_driver_1.CassandraDriverInstrumentation,
  '@opentelemetry/instrumentation-connect': instrumentation_connect_1.ConnectInstrumentation,
  '@opentelemetry/instrumentation-cucumber': instrumentation_cucumber_1.CucumberInstrumentation,
  '@opentelemetry/instrumentation-dataloader': instrumentation_dataloader_1.DataloaderInstrumentation,
  '@opentelemetry/instrumentation-dns': instrumentation_dns_1.DnsInstrumentation,
  '@opentelemetry/instrumentation-express': instrumentation_express_1.ExpressInstrumentation,
  '@opentelemetry/instrumentation-fs': instrumentation_fs_1.FsInstrumentation,
  '@opentelemetry/instrumentation-generic-pool': instrumentation_generic_pool_1.GenericPoolInstrumentation,
  '@opentelemetry/instrumentation-graphql': instrumentation_graphql_1.GraphQLInstrumentation,
  '@opentelemetry/instrumentation-grpc': instrumentation_grpc_1.GrpcInstrumentation,
  '@opentelemetry/instrumentation-hapi': instrumentation_hapi_1.HapiInstrumentation,
  '@opentelemetry/instrumentation-host-metrics': instrumentation_host_metrics_1.HostMetricsInstrumentation,
  '@opentelemetry/instrumentation-http': instrumentation_http_1.HttpInstrumentation,
  '@opentelemetry/instrumentation-ioredis': instrumentation_ioredis_1.IORedisInstrumentation,
  '@opentelemetry/instrumentation-kafkajs': instrumentation_kafkajs_1.KafkaJsInstrumentation,
  '@opentelemetry/instrumentation-knex': instrumentation_knex_1.KnexInstrumentation,
  '@opentelemetry/instrumentation-koa': instrumentation_koa_1.KoaInstrumentation,
  '@opentelemetry/instrumentation-lru-memoizer': instrumentation_lru_memoizer_1.LruMemoizerInstrumentation,
  '@opentelemetry/instrumentation-memcached': instrumentation_memcached_1.MemcachedInstrumentation,
  '@opentelemetry/instrumentation-mongodb': instrumentation_mongodb_1.MongoDBInstrumentation,
  '@opentelemetry/instrumentation-mongoose': instrumentation_mongoose_1.MongooseInstrumentation,
  '@opentelemetry/instrumentation-mysql2': instrumentation_mysql2_1.MySQL2Instrumentation,
  '@opentelemetry/instrumentation-mysql': instrumentation_mysql_1.MySQLInstrumentation,
  '@opentelemetry/instrumentation-nestjs-core': instrumentation_nestjs_core_1.NestInstrumentation,
  '@opentelemetry/instrumentation-net': instrumentation_net_1.NetInstrumentation,
  '@opentelemetry/instrumentation-openai': instrumentation_openai_1.OpenAIInstrumentation,
  '@opentelemetry/instrumentation-oracledb': instrumentation_oracledb_1.OracleInstrumentation,
  '@opentelemetry/instrumentation-pg': instrumentation_pg_1.PgInstrumentation,
  '@opentelemetry/instrumentation-pino': instrumentation_pino_1.PinoInstrumentation,
  '@opentelemetry/instrumentation-redis': instrumentation_redis_1.RedisInstrumentation,
  '@opentelemetry/instrumentation-restify': instrumentation_restify_1.RestifyInstrumentation,
  '@opentelemetry/instrumentation-router': instrumentation_router_1.RouterInstrumentation,
  '@opentelemetry/instrumentation-runtime-node': instrumentation_runtime_node_1.RuntimeNodeInstrumentation,
  '@opentelemetry/instrumentation-socket.io': instrumentation_socket_io_1.SocketIoInstrumentation,
  '@opentelemetry/instrumentation-tedious': instrumentation_tedious_1.TediousInstrumentation,
  '@opentelemetry/instrumentation-undici': instrumentation_undici_1.UndiciInstrumentation,
  '@opentelemetry/instrumentation-winston': instrumentation_winston_1.WinstonInstrumentation,
};

const defaultExcluded = ['@opentelemetry/instrumentation-fs', '@opentelemetry/instrumentation-host-metrics'];

function checkNames(names: readonly string[]): void {
  for (const name of names) {
    if (!Object.prototype.hasOwnProperty.call(instrumentations, name)) {
      diag.error(`Provided instrumentation name "${name}" not found`);
    }
  }
}

function fromEnv(key: string): string[] {
  const value = process.env[key];
  if (value == null) return [];
  const names = value.split(',').map(name => `@opentelemetry/instrumentation-${name.trim()}`);
  checkNames(names);
  return names;
}

function shouldDisable(name: string, config: InstrumentationConfig, enabled: string[], disabled: string[]): boolean {
  if (config.enabled === false) {
    diag.debug(`Disabling instrumentation for ${name} - disabled by user config`);
    return true;
  }
  if (config.enabled === true) {
    diag.debug(`Enabling instrumentation for ${name} - explicitly enabled by user config`);
    return false;
  }
  if (disabled.includes(name)) {
    diag.debug(`Disabling instrumentation for ${name} - disabled by env var`);
    return true;
  }
  const hasEnabledEnv = !!process.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS;
  if (hasEnabledEnv && !enabled.includes(name)) {
    diag.debug(`Disabling instrumentation for ${name} - not in enabled env var list`);
    return true;
  }
  if (!hasEnabledEnv && defaultExcluded.includes(name)) {
    diag.debug(`Disabling instrumentation for ${name} - excluded by default`);
    return true;
  }
  return false;
}

export function createNodeInstrumentations(configs: Record<string, unknown> = {}): Instrumentation[] {
  checkNames(Object.keys(configs));
  const enabled = process.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS
    ? fromEnv('OTEL_NODE_ENABLED_INSTRUMENTATIONS')
    : Object.keys(instrumentations).filter(name => !defaultExcluded.includes(name));
  const disabled = process.env.OTEL_NODE_DISABLED_INSTRUMENTATIONS
    ? fromEnv('OTEL_NODE_DISABLED_INSTRUMENTATIONS')
    : [];
  const selected: Instrumentation[] = [];
  for (const [name, Constructor] of Object.entries(instrumentations)) {
    const config = (configs[name] ?? {}) as InstrumentationConfig;
    if (shouldDisable(name, config, enabled, disabled)) continue;
    try {
      diag.debug(`Loading instrumentation for ${name}`);
      selected.push(new Constructor(config));
    } catch (error) {
      // Match the upstream diagnostic call without coercing the thrown value.
      diag.error(error as string);
    }
  }
  return selected;
}
