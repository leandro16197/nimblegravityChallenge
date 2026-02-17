import React from "react";
import JobItem from "./jobItems";

const JobList = ({ jobs, candidate }) => {
  return (
    <div className="jobs-grid">
      {jobs.map((job) => (
        <JobItem
          key={job.id}
          job={job}
          candidate={candidate}
        />
      ))}
    </div>
  );
};
export default JobList;
