import { Modal } from "react-bootstrap";
import { useState } from "react";
import { toast } from "react-toastify";
import { get, put } from "../../utils/httpHelper";

const TaskCancel = ({
  show,
  setShow,
  task,
  setTask,
  setTaskStatus,
  setProgress,
  setTaskComplete,
  setTasks,
  setSubTasks,
  parentTaskGuid,
  dashboardUrl,
  slaUrl,
  updateProject,
  cancelUpdate,
  notRequiredTaskFlag,
  setNotRequiredTaskFlag
}) => {
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const notifySuccess = (message) => toast.success(message);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (!notRequiredTaskFlag) {
      setLoading(false);
      setShow(false);
      await updateProject(notes);
    }
    else {
      try {
        const res = await put(`/api/Task/${task.guid}/Update`,
          {
            path: "STATUS",
            value: "NOT_REQUIRED",
            comment: notes
          });
        if (res?.success === true) {
          const tasksRes = await get(dashboardUrl ? dashboardUrl : slaUrl ? slaUrl : parentTaskGuid ? `/api/Task/${parentTaskGuid}` : `/api/Task/GetProjectTasks/${res.data?.project?.guid}`);
          setTask && setTask(res.data);
          setTaskStatus && setTaskStatus(res.data?.status);
          setProgress && setProgress(0);
          setTaskComplete && setTaskComplete(false);
          slaUrl ? setTasks(tasksRes?.data?.tasks) : parentTaskGuid ? setSubTasks(tasksRes?.data?.subTasks) : setTasks(tasksRes?.data);
          setNotRequiredTaskFlag && setNotRequiredTaskFlag(false);
          setLoading(false);
          setErrors({});
          setShow(false);
          notifySuccess("Updated Task Status Successfully");
        }
      } catch (error) {
        setErrors(error?.response?.data?.errors);
        setLoading(false);
      }
    }
  };

  return (
    <Modal
      show={show}
      size="md"
      className="my-5 py-5"
      backdrop='static'
      style={{ zIndex: '1201' }}
      onHide={() => {
        (!notRequiredTaskFlag && cancelUpdate) && cancelUpdate();
        setNotRequiredTaskFlag && setNotRequiredTaskFlag(false);
        setShow(false);
      }}
    >
      <Modal.Header closeButton />

      <Modal.Body>
        <form className="row" onSubmit={handleSubmit}>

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

      </Modal.Body>
    </Modal>
  );
};

export default TaskCancel;
