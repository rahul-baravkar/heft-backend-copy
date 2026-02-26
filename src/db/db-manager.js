import mysql from 'mysql2/promise'
import logger from '../logger/winston.logger.js'
import ENV from '../config/env.js'

class DatabaseManager {
  constructor(host, user, password, db) {
    this.pool = null
    this.pingInterval = null
    this.maxRetries = 3
    this.retryDelay = 2000
    this.host = host
    this.user = user
    this.password = password
    this.db = db
    this.isReconnecting = false
  }

  async initialize() {
    let retryCount = 0

    while (retryCount < this.maxRetries) {
      try {
        if (this.pool) {
          await this.pool.end().catch(() => {})
          this.pool = null
        }

        // ✅ NO SSL CONFIG (server doesn't support it)
        this.pool = mysql.createPool({
          host: this.host,
          user: this.user,
          password: this.password,
          database: this.db,
          port: 3306,
          waitForConnections: true,
          connectionLimit: 5,
          queueLimit: 0,
          enableKeepAlive: true,
          keepAliveInitialDelay: 0,
          connectTimeout: 15000,
        })

        // Test connection
        await this.pool.query('SELECT 1')

        logger.info({ msg: 'Database pool initialized successfully' })

        this._startKeepAlivePing()

        return
      } catch (error) {
        retryCount++

        logger.error({
          msg: `Pool initialization failed (attempt ${retryCount}/${this.maxRetries})`,
          error: error.message,
          stack: error.stack,
        })

        if (retryCount >= this.maxRetries) {
          throw new Error(
            `Failed to initialize database pool after ${this.maxRetries} attempts: ${error.message}`
          )
        }

        const delay = this.retryDelay * Math.pow(2, retryCount - 1)
        logger.info({ msg: `Retrying in ${delay}ms...` })
        await this._sleep(delay)
      }
    }
  }

  _startKeepAlivePing() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
    }

    this.pingInterval = setInterval(async () => {
      try {
        if (!this.pool) return
        await this.pool.query('SELECT 1')
      } catch (error) {
        logger.error({ msg: 'Keep-alive ping failed', error: error.message })

        if (!this.isReconnecting) {
          this.isReconnecting = true
          try {
            await this.close()
            await this.initialize()
            logger.info({ msg: 'Reconnected successfully' })
          } catch (reconnectError) {
            logger.error({
              msg: 'Reconnection failed',
              error: reconnectError.message,
            })
          } finally {
            this.isReconnecting = false
          }
        }
      }
    }, 60000)
  }

  async executeQuery(query, params = []) {
    try {
      if (!this.pool) throw new Error('Database not initialized')

      const [rows] = await this.pool.execute(query, params)
      return rows
    } catch (error) {
      logger.error({
        msg: 'Query execution failed',
        error: error.message,
        query,
      })
      throw error
    }
  }

  async addEntry(tableName, data) {
    try {
      if (!this.pool) throw new Error('Database not initialized')

      const columns = Object.keys(data).join(', ')
      const placeholders = Object.keys(data)
        .map(() => '?')
        .join(', ')
      const values = Object.values(data)

      const query = `INSERT INTO \`${tableName}\` (${columns}) VALUES (${placeholders})`

      await this.pool.execute(query, values)

      logger.info({ msg: `Inserted into ${tableName}` })
    } catch (error) {
      logger.error({
        msg: `Insert failed for ${tableName}`,
        error: error.message,
      })
      throw error
    }
  }

  async query(queryString, params = []) {
    try {
      if (!this.pool) throw new Error('Database not initialized')

      const [rows] = await this.pool.query(queryString, params)
      return rows
    } catch (error) {
      logger.error({
        msg: 'Query failed',
        error: error.message,
      })
      throw error
    }
  }

  async close() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
      this.pingInterval = null
    }

    if (this.pool) {
      await this.pool.end()
      this.pool = null
      logger.info({ msg: 'Database pool closed' })
    }
  }

  _sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

const dbManagerView = new DatabaseManager(
  ENV.DB_READ_HOST,
  ENV.DB_READ_USER,
  ENV.DB_READ_PASSWORD,
  ENV.DB_READ_NAME
)

export { dbManagerView }
