export default ({action}) => 
`
MERGE (p:Product {productId: $productId})
MERGE (s:Session {sessionId: $sessionId})
MERGE (s)-[r:${action}]->(p)
ON CREATE SET 
    r.timestamp = $timestamp, 
    r.counter = 1
ON MATCH SET 
    r.counter = r.counter + 1, 
    r.lastUpdated = $timestamp
`;
