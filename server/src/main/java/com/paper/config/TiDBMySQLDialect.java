package com.paper.config;

import org.hibernate.dialect.MySQLDialect;
import org.hibernate.engine.jdbc.dialect.spi.DialectResolutionInfo;

/**
 * MySQLDialect variant compatible with TiDB.
 * TiDB does not resolve table aliases in `FOR UPDATE OF <alias>`,
 * so alias-based lock clauses are disabled in favor of standard `FOR UPDATE`.
 */
public class TiDBMySQLDialect extends MySQLDialect {

    public TiDBMySQLDialect() {
        super();
    }

    public TiDBMySQLDialect(DialectResolutionInfo info) {
        super(info);
    }

    @Override
    protected boolean supportsAliasLocks() {
        return false;
    }
}
