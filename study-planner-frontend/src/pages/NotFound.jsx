import { Link } from "react-router";

const NotFound = () => (
  <main className="container">
    <div className="card empty">
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/dashboard" className="btn btn-primary">Back to dashboard</Link>
    </div>
  </main>
);

export default NotFound;