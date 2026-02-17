import React, { useState } from "react";
import JobList from "./components/jobList";

const BASE_URL =
  "https://botfilter-h5ddh6dye8exb7ha.centralus-01.azurewebsites.net";

function App() {
  const [email, setEmail] = useState("");
  const [candidate, setCandidate] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError(null);

      const candidateRes = await fetch(
        `${BASE_URL}/api/candidate/get-by-email?email=${email}`
      );

      if (!candidateRes.ok) {
        const errData = await candidateRes.json();
        throw new Error(errData.message || "Error obteniendo candidato");
      }

      const candidateData = await candidateRes.json();
      setCandidate(candidateData);

      const jobsRes = await fetch(`${BASE_URL}/api/jobs/get-list`);

      if (!jobsRes.ok) {
        throw new Error("Error obteniendo posiciones");
      }

      const jobsData = await jobsRes.json();
      setJobs(jobsData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando posiciones...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="loading-container">
        <p className="error">{error}</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <h1 className="title">
        {!candidate ? "Portal de Postulación" : "Vacantes Disponibles"}
      </h1>

      {!candidate && (
        <p className="subtitle">
          Ingresá tu correo electrónico para ver y postularte a las vacantes disponibles.
        </p>
      )}

      {!candidate && (
        <form
          className="job-card"
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
        >
          <h3 className="form-title">Ingreso de Candidato</h3>

          <input
            className="repo-input"
            type="email"
            placeholder="Ingresá tu correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            className="submit-btn"
            type="submit"
          >
            Buscar Vacantes
          </button>
        </form>
      )}

      {candidate && (
        <>
          <p style={{ marginBottom: "20px" }}>
            Bienvenido/a {candidate.firstName} {candidate.lastName}
          </p>
          <JobList jobs={jobs} candidate={candidate} />
        </>
      )}
    </div>
  );
}

export default App;
