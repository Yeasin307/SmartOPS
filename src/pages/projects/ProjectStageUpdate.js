import { Modal } from "react-bootstrap";
import { useState } from "react";
import { toast } from "react-toastify";
import Select from "react-select";
import { get, put } from "../../utils/httpHelper";

const ProjectStageUpdate = ({
  show,
  setShow,
  project,
  setProject,
  setDisabled
}) => {
  const [stage, setStage] = useState({ label: "Declined", value: "Declined" });
  const [notes, setNotes] = useState("");
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const notifySuccess = (message) => toast.success(message);
  const notifyError = (message) => toast.error(message);

  const options = [
    { label: 'Declined', value: 'Declined' },
    { label: 'On Hold', value: 'On_Hold' },
    { label: 'Service Canceled', value: 'Service_Canceled' }
  ]

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await put(`/api/Project/UpdateStage`,
        {
          Guid: project.guid,
          Stage: stage.value,
          Note: notes
        });
      if (res?.success === true) {
        const projectRes = await get(`/api/Project/${project.guid}`);
        setProject(projectRes?.data);
        if (options.find((option) => option.value === projectRes?.data?.stage)) {
          setDisabled(true);
        }
        setLoading(false);
        setErrors({});
        setShow(false);
        setShowNoteModal(false);
        notifySuccess("Status Updated");
      }
    } catch (error) {
      setErrors(error?.response?.data?.message);
      notifyError(error?.response?.data?.message);
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      size={showNoteModal ? 'md' : 'sm'}
      backdrop="static"
      className={showNoteModal ? "my-5 py-5" : "pt-5 pb-2"}
      style={{ zIndex: '1201' }}
      onHide={() => { setShow(false); setShowNoteModal(false); }}
    >

      <Modal.Header closeButton />

      <Modal.Body style={{ overflow: "visible" }}>
        {showNoteModal ?
          <form
            className="row"
            onSubmit={handleSubmit}
          >
            <div className="col-md-12 mb-4">
              <label>Notes</label><code>*</code>
              <textarea
                required
                rows={3}
                className="form-control"
                onChange={(e) => setNotes(e.target.value)}
              />
              <span style={{ color: "#dc3545" }}>{errors?.Message}</span>
            </div>

            <div className="col-md-12">
              <button
                type="submit"
                className="btn btn-success btn-block btn-flat"
                disabled={loading}
              >
                {loading && <i className="fas fa-spinner fa-spin"></i>}
                {loading && <span> Saving</span>}
                {!loading && <span> Submit</span>}
              </button>
            </div>
          </form>
          :
          <form
            className="row"
            onSubmit={(e) => { e.preventDefault(); setShowNoteModal(true); }}
          >
            <div className="col-md-12 mb-3">
              <label>Update Stage</label>
              <Select
                name="stage"
                options={options}
                value={stage}
                onChange={(value) => setStage(value)}
              />
              <span style={{ color: "#dc3545" }}>{errors?.stage}</span>
              {(stage.value === 'Declined' || stage.value === 'On_Hold' || stage.value === "Service_Canceled") ?
                <i className='text-danger text-sm'>Tasks of this project won't appear on the dashboard after this action.</i> : null
              }
            </div>

            <div className="col-md-12">
              <button
                type="submit"
                className="btn btn-success btn-block btn-flat"
              >
                Update
              </button>
            </div>
          </form>}

      </Modal.Body>
    </Modal>
  );
};

export default ProjectStageUpdate;