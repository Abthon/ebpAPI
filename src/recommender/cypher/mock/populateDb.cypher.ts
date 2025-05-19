import { Actions } from "src/recommender/_edges";

export default () => `
// === Create Users ===
MERGE (u1:User {userId: '11111111-1111-1111-1111-111111111111'})
MERGE (u2:User {userId: '22222222-2222-2222-2222-222222222222'})
MERGE (u3:User {userId: '33333333-3333-3333-3333-333333333333'})
MERGE (u4:User {userId: '44444444-4444-4444-4444-444444444444'})
MERGE (u5:User {userId: '55555555-5555-5555-5555-555555555555'})

// === Create Today's Sessions and Link to Users ===
MERGE (s1:Session {sessionId: 's-1747612800000', userId: '11111111-1111-1111-1111-111111111111', timestamp: '1747657702351'})
MERGE (u1)-[:STARTED]->(s1)

MERGE (s2:Session {sessionId: 's-1747612800000', userId: '22222222-2222-2222-2222-222222222222', timestamp: '1747657702352'})
MERGE (u2)-[:STARTED]->(s2)

MERGE (s3:Session {sessionId: 's-1747612800000', userId: '33333333-3333-3333-3333-333333333333', timestamp: '1747657702353'})
MERGE (u3)-[:STARTED]->(s3)

MERGE (s4:Session {sessionId: 's-1747612800000', userId: '44444444-4444-4444-4444-444444444444', timestamp: '1747657702354'})
MERGE (u4)-[:STARTED]->(s4)

MERGE (s5:Session {sessionId: 's-1747612800000', userId: '55555555-5555-5555-5555-555555555555', timestamp: '1747657702355'})
MERGE (u5)-[:STARTED]->(s5)

// === Create Products ===
MERGE (p1:Product {productId: 'a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1'})
MERGE (p2:Product {productId: 'b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2'})
MERGE (p3:Product {productId: 'c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3'})
MERGE (p4:Product {productId: 'd4d4d4d4-d4d4-d4d4-d4d4-d4d4d4d4d4d4'})
MERGE (p5:Product {productId: 'e5e5e5e5-e5e5-e5e5-e5e5-e5e5e5e5e5e5'})

// === Create Actions from Sessions to Products ===
MERGE (s1)-[r1:${Actions.TO_VIEW}]->(p1)
  ON CREATE SET r1.timestamp = '1747657702400', r1.counter = 1

MERGE (s1)-[r2:${Actions.TO_CART}]->(p2)
  ON CREATE SET r2.timestamp = '1747657702401', r2.counter = 1

MERGE (s2)-[r3:${Actions.TO_WISHLIST}]->(p1)
  ON CREATE SET r3.timestamp = '1747657702402', r3.counter = 1

MERGE (s2)-[r4:${Actions.TO_VIEW}]->(p3)
  ON CREATE SET r4.timestamp = '1747657702403', r4.counter = 1

MERGE (s3)-[r5:${Actions.TO_CART}]->(p2)
  ON CREATE SET r5.timestamp = '1747657702404', r5.counter = 1

MERGE (s3)-[r6:${Actions.TO_WISHLIST}]->(p5)
  ON CREATE SET r6.timestamp = '1747657702405', r6.counter = 1

MERGE (s4)-[r7:${Actions.TO_CART}]->(p4)
  ON CREATE SET r7.timestamp = '1747657702406', r7.counter = 1

MERGE (s4)-[r8:${Actions.TO_VIEW}]->(p5)
  ON CREATE SET r8.timestamp = '1747657702407', r8.counter = 1

MERGE (s5)-[r9:${Actions.TO_VIEW}]->(p1)
  ON CREATE SET r9.timestamp = '1747657702408', r9.counter = 1

MERGE (s5)-[r10${Actions.TO_WISHLIST}]->(p3)
  ON CREATE SET r10.timestamp = '1747657702409', r10.counter = 1

  `;

//  Should return when executed in a neo4j db something like this:
//  Added 15 labels, created 15 nodes, set 45 properties, created 15 relationships, completed after XXXX ms.
