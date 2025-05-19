export default () => `
    MATCH (s:Session)-[]->(p1:Product),
        (s)-[]->(p2:Product)
    WHERE id(p1) < id(p2)  // Avoid self-pairing or duplicate pairs
    WITH p1, p2, COUNT(s) AS coOccurrenceCount
    MERGE (p1)-[r:IN_SAME_SESSION_WITH]->(p2)
    ON CREATE SET r.coOccurrence = coOccurrenceCount
    ON MATCH SET r.coOccurrence = r.coOccurrence + coOccurrenceCount
            `;