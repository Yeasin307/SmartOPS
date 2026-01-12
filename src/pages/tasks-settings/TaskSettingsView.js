import { Modal } from "react-bootstrap";
import Moment from "react-moment";

const TaskSettingsView = ({ show, setShow, data }) => {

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
                Viewing Task Admin : {data?.taskName}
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
                                <b>Code</b>
                            </td>
                            <td className='col-4'>{data.code}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Due Date Days</b>
                            </td>
                            <td className='col-4'>{data.dueDateDays}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Due Date Approaches</b>
                            </td>
                            <td className='col-4'>
                                {data.dueDateApproaches === 'AFTER_TODAY' ? 'After Project Start' : data.dueDateApproaches === 'BEFORE_START' ? 'Before Construction' : data.dueDateApproaches === 'BEFORE_OCCUPANCY' ? 'Before Occupancy' : data.dueDateApproaches === 'AFTER_OCCUPANCY' ? 'After Occupancy' : data.dueDateApproaches === 'AFTER_START' ? 'After Construction' : null}
                            </td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Deadline Days</b>
                            </td>
                            <td className='col-4'>{data.deadlineDays}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Deadline Approaches</b>
                            </td>
                            <td className='col-4'>
                                {data.deadlineApproaches === 'AFTER_TODAY' ? 'After Project Start' : data.deadlineApproaches === 'BEFORE_START' ? 'Before Construction' : data.deadlineApproaches === 'BEFORE_OCCUPANCY' ? 'Before Occupancy' : data.deadlineApproaches === 'AFTER_OCCUPANCY' ? 'After Occupancy' : data.deadlineApproaches === 'AFTER_START' ? 'After Construction' : null}
                            </td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Estimated Effort Hours</b>
                            </td>
                            <td className='col-4'>{data.estimatedEffortHrs}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Parent Task</b>
                            </td>
                            <td className='col-4'>{data?.parentTask && (data?.parentTask?.code + " " + data?.parentTask?.taskName)}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Task Owner Role</b>
                            </td>
                            <td className='col-4'>{data?.taskOwnerRole?.name}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Skip Calculation</b>
                            </td>
                            <td className='col-4'>{data.skipCalculation ? "Yes" : "No"}</td>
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
                            <td className='col-4'>{data.createdByUser?.name}</td>
                        </tr>
                        <tr className='row'>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Updated At</b>
                            </td>
                            <td className='col-4'>{data.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">{data.updatedAt}</Moment>}</td>
                            <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                <b>Updated By</b>
                            </td>
                            <td className='col-4'>{data.updatedByUser?.name}</td>
                        </tr>
                    </tbody>
                </table>
            </Modal.Body>
        </Modal>
    );
};

export default TaskSettingsView;