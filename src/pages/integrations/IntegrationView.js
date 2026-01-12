import { Modal } from "react-bootstrap";
import Moment from "react-moment";

const IntegrationView = ({ show, setShow, data }) => {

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
                Viewing Integration : {data.description}
            </Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>
                <pre>
                    <table className="table borderless">
                        <tbody>
                            <tr>
                                <td>
                                    <b>Vendors</b>
                                </td>
                                <td>
                                    <ul>
                                        {data?.vendors?.map(vd => <li key={vd.value}>{vd.label}</li>)}
                                    </ul>
                                </td>
                                <td>
                                    <b>Created By:</b>
                                    <br />
                                    <b>Created At:</b>
                                    <br />
                                    <b>Updated By:</b>
                                    <br />
                                    <b>Updated At:</b>
                                </td>
                                <td>
                                    {data?.createdBy?.name}
                                    <br />
                                    {data.createdAt && <Moment format="DD-MMM-YYYY H:mm:ss">{data.createdAt}</Moment>}
                                    <br />
                                    {data?.updatedBy?.name}
                                    <br />
                                    {data.updatedAt && <Moment format="DD-MMM-YYYY H:mm:ss">{data.updatedAt}</Moment>}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </pre>
                <br />
            </Modal.Body>
        </Modal>
    );
};

export default IntegrationView;