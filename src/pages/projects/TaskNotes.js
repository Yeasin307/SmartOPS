import { Modal } from "react-bootstrap";

const TaskNotes = ({ showNote, setShowNote, notes }) => {

  return (
    <Modal
      size='sm'
      className="pt-5 pb-2"
      backdrop="static"
      show={showNote}
      style={{ zIndex: '1201' }}
    >
      <Modal.Body>
        {notes}
        <br />
        <button
          className="btn btn-sm btn-secondary btn-flat float-right mt-2"
          onClick={() => setShowNote(!showNote)}
        >
          Close
        </button>
      </Modal.Body>
    </Modal>
  );
};

export default TaskNotes;
