from SPARQLWrapper import SPARQLWrapper, JSON

# Test DBpedia SPARQL query
sparql = SPARQLWrapper("https://dbpedia.org/sparql")
query = """
SELECT ?name WHERE { 
    ?company a dbo:Company ; 
             rdfs:label ?name . 
    FILTER (lang(?name) = "en") 
    FILTER (regex(?name, "Microsoft", "i")) 
} LIMIT 1
"""

sparql.setQuery(query)
sparql.setReturnFormat(JSON)
results = sparql.query().convert()
print("Results:", results)