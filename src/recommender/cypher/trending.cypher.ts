export default () => `
    WITH datetime().epochMillis AS now
    MATCH (s:Session)-[]->(p:Product)
    WHERE toInteger(s.timestamp) >= now - 86400000 // last 24 hours
    RETURN p.productId AS trendingProduct, COUNT(*) AS interactions
    ORDER BY interactions DESC
    LIMIT 10
`;