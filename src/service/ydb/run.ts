

import { Driver } from "@ydbjs/core";
import { query } from "@ydbjs/query";
import { MetadataCredentialsProvider } from "@ydbjs/auth/metadata";

const db = `grpcs://ydb.serverless.yandexcloud.net:2135/?database=/ru-central1/b1g1u26hb5bucejio3fi/etng6b7nc92k2hnpqi0f`;

export async function run() {
  const driver = await connectDriver();
  return query(driver);
}

export async function connectDriver() {
  try {
    const credentialsProvider = new MetadataCredentialsProvider();

    const driver = new Driver(db, {
      credentialsProvider,
    });

    await driver.ready();

    return driver;
  } catch (error) {
    console.error("YDB error:", error);
    throw error;
  }
}
