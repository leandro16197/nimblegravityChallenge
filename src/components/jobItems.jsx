import React, { useState } from "react";

const BASE_URL =
  "https://botfilter-h5ddh6dye8exb7ha.centralus-01.azurewebsites.net";

const JobItem = ({ job, candidate }) => {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isError, setIsError] = useState(false);

  const isValidGithubUrl = (url) => {
    return /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(url);
  };

  const handleSubmit = async () => {
    if (loading) return;

    if (!candidate?.uuid || !candidate?.candidateId) {
      setMessage("Datos del candidato inválidos.");
      setIsError(true);
      return;
    }

    const cleanedUrl = repoUrl.trim();

    if (!cleanedUrl) {
      setMessage("La URL del repositorio es obligatoria.");
      setIsError(true);
      return;
    }

    if (!isValidGithubUrl(cleanedUrl)) {
      setMessage("La URL debe ser un repositorio válido de GitHub.");
      setIsError(true);
      return;
    }

    try {
      setLoading(true);
      setMessage(null);
      setIsError(false);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000); 
      console.log({
        uuid: candidate.uuid,
        jobId: job.id,
        candidateId: candidate.candidateId,
        repoUrl: cleanedUrl,
      });
      const response = await fetch(
        `${BASE_URL}/api/candidate/apply-to-job`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            uuid: candidate.uuid,
            jobId: job.id,
            candidateId: candidate.candidateId,
            applicationId: candidate.applicationId,
            repoUrl: cleanedUrl,
          })

        }
      );



      clearTimeout(timeout);

      let data = null;

      try {
        data = await response.json();
      } catch {
        throw new Error("Respuesta inválida del servidor.");
      }

      if (!response.ok) {
        if (response.status === 409) {
          throw new Error("Ya te postulaste a esta vacante.");
        }

        if (response.status === 400) {
          throw new Error("Los datos enviados no son válidos.");
        }

        if (response.status === 404) {
          throw new Error("La vacante no existe o fue eliminada.");
        }

        if (response.status >= 500) {
          throw new Error("Error interno del servidor. Intentá más tarde.");
        }

        throw new Error(
          data?.message || "No se pudo completar la postulación."
        );
      }

      if (!data?.ok) {
        throw new Error("La postulación no pudo completarse.");
      }

      setMessage("Postulación enviada correctamente.");
      setIsError(false);
      setRepoUrl("");

    } catch (err) {
      if (err.name === "AbortError") {
        setMessage("La solicitud tardó demasiado. Intente nuevamente.");
      } else if (!navigator.onLine) {
        setMessage("Sin conexión a internet.");
      } else {
        setMessage(
          err.message || "Ocurrió un error inesperado."
        );
      }
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="job-card">
      <h3 className="job-title">{job.title}</h3>

      <input
        className="repo-input"
        type="text"
        placeholder="https://github.com/tu-usuario/tu-repo"
        value={repoUrl}
        onChange={(e) => setRepoUrl(e.target.value)}
      />

      <button
        className="submit-btn"
        onClick={handleSubmit}
        disabled={loading || !repoUrl.trim()}
      >
        {loading ? "Enviando..." : "Postularme"}
      </button>

      {message && (
        <p className={isError ? "error" : "success"}>
          {message}
        </p>
      )}
    </div>
  );
};

export default JobItem;
