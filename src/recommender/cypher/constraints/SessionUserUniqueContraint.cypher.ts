export default () => `
        CREATE CONSTRAINT session_user_unique IF NOT EXISTS
        FOR (s:Session)
        REQUIRE (s.sessionId, s.userId) IS UNIQUE
      `