import { Actions } from "../_edges";

export default async ({action}: {action:Actions}) => 
`
MERGE (p:Product {productId: $productId, isVariant: $isVariant })
MERGE (s:Session {sessionId: $sessionId})
MERGE (s)-[r:${action}]->(p)
ON CREATE SET 
    r.timestamp = $timestamp, 
    r.counter = 1
ON MATCH SET 
    r.counter = r.counter + 1, 
    r.lastUpdated = $timestamp
`;
