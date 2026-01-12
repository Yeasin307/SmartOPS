import { Modal } from "react-bootstrap";
import Moment from "react-moment";

const HardwareView = ({ show, setShow, data }) => {

    return (
        <Modal
            show={show}
            size="lg"
            backdrop="static"
            className="my-5"
            style={{ zIndex: '1201' }}
            onHide={() => setShow(false)}
        >
            <Modal.Header closeButton>
                Viewing Hardware : {data.name}
            </Modal.Header>

            <Modal.Body style={{ overflow: "visible" }}>
                <pre>
                    <table className="table borderless">
                        <tbody>
                            <tr>
                                <td>
                                    <b>Color:</b>
                                </td>
                                <td>
                                    <ul>
                                        {data?.colors?.map(color => <li>{color}</li>)}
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
                            <tr>
                                <td>
                                    <b>Firmware Version:</b>
                                </td>
                                <td>
                                    <ul>
                                        {data?.firmwareVersions?.map(firmware => <li>{firmware}</li>)}
                                    </ul>
                                </td>
                                <td></td>
                                <td></td>
                            </tr>
                            <tr>
                                <td>
                                    <b>Model Number:</b>
                                </td>
                                <td>
                                    <ul>
                                        {data?.modelNumbers?.map(model => <li>{model}</li>)}
                                    </ul>
                                </td>
                                <td>
                                    <b>Notes:</b>
                                </td>
                                <td>
                                    {data?.notes}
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

export default HardwareView;