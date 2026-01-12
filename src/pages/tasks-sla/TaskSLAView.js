import { Modal } from "react-bootstrap";
import Moment from "react-moment";

const TaskSLAView = ({ show, setShow, data }) => {

    return (
        <Modal
            show={show}
            size="lg"
            backdrop="static"
            className="my-5"
            style={{ zIndex: '1201' }}
            onHide={() => setShow(false)}
        >
            <Modal.Header
                closeButton
            >
                Viewing Task SLA : {data?.taskName}
            </Modal.Header>

            <Modal.Body>
                <table className="table borderless">
                    <tbody style={{ fontSize: '14px' }}>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Task Name</b>
                            </td>
                            <td className='col-4'>{data.taskName}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Task Owner Role</b>
                            </td>
                            <td className='col-4'>{data?.taskOwnerRole?.name}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Due Date Days</b>
                            </td>
                            <td className='col-4'>{data.dueDateDays}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Due Date Approaches</b>
                            </td>
                            <td className='col-4'>{data.dueDateApproaches}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Deadline Days</b>
                            </td>
                            <td className='col-4'>{data.deadlineDays}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Deadline Approaches</b>
                            </td>
                            <td className='col-4'>{data.deadlineApproaches}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Parent Task</b>
                            </td>
                            <td className='col-4'>{data?.parentSlaAdmin?.taskName}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Task Description</b>
                            </td>
                            <td className='col-10'>{data.taskDescription}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Created At</b>
                            </td>
                            <td className='col-4'> {data.createdAt && <Moment format="DD MMM YYYY H:mm:ss">{data.createdAt}</Moment>}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Created By</b>
                            </td>
                            <td className='col-4'>{data.createdBy}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Updated At</b>
                            </td>
                            <td className='col-4'>{data.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">{data.updatedAt}</Moment>}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Updated By</b>
                            </td>
                            <td className='col-4'>{data.updatedBy}</td>
                        </tr>
                    </tbody>
                </table>
            </Modal.Body>
        </Modal>
    );
};

export default TaskSLAView;