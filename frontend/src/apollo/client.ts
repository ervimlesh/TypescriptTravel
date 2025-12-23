import { ApolloClient, InMemoryCache } from "@apollo/client";

export const client = new ApolloClient({
  uri: "http://localhost:5000/graphql", // backend URL
  cache: new InMemoryCache(),
});
