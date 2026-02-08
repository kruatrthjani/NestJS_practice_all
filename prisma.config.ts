// Prisma 7 configuration file
// Uses environment variables for datasource configuration

import 'dotenv/config'
import { defineConfig } from 'prisma'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined in the environment')
}

export default defineConfig({
  schema: 'prisma/schema.prisma',

  migrations: {
    path: 'prisma/migrations',
  },

  datasource: {
    url: process.env.DATABASE_URL,
  },
})
