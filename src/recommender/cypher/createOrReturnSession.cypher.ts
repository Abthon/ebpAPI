export default () => `
        MERGE (u:User {userId: $userId})
        MERGE (s:Session {sessionId: $sessionId, userId: $userId})
            ON CREATE SET s.timestamp = $timestamp
        MERGE (u)-[:STARTED]->(s)
        RETURN s
        `
