import { Modal } from "react-bootstrap";
import { useState } from "react";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import { get, put } from "../../utils/httpHelper";

const ProjectResume = ({
    show,
    setShow,
    project,
    setProject,
    setDisabled
}) => {
    const [projectStart, setProjectStart] = useState(null);
    const [propSignDate, setPropSignDate] = useState(null);
    const [constructionStart, setConstructionStart] = useState(null);
    const [firstOccupancy, setFirstOccupancy] = useState(null);
    const [finalOccupancy, setFinalOccupancy] = useState(null);

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const notifySuccess = (message) => toast.success(message);

    const defaultDates = () => {
        setProjectStart(project.projectInformation.projectStartDate)
        setPropSignDate(project.projectInformation.propSignDate)
        setConstructionStart(project.projectInformation.constructionStartDate)
        setFirstOccupancy(project.projectInformation.firstOccupancyDate)
        setFinalOccupancy(project.projectInformation.finalOccupancyDate)
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await put(`/api/Project/Resume`,
                {
                    projectGuid: project.guid,
                    projectStartDate: projectStart,
                    propSignDate,
                    constructionStartDate: constructionStart,
                    firstOccupancyDate: firstOccupancy,
                    finalOccupancyDate: finalOccupancy
                });
            if (res?.success === true) {
                const projectRes = await get(`/api/Project/${project.guid}`);
                setProject(projectRes?.data);
                if (projectRes?.data?.stage !== "Declined" || projectRes?.data?.stage !== "On_Hold" || projectRes?.data?.stage !== "Service_Canceled") {
                    setDisabled(false);
                }
                setLoading(false);
                setErrors({});
                setShow(false);
                notifySuccess("Resumed Project Successfully");
                setProjectStart(null);
                setPropSignDate(null);
                setConstructionStart(null);
                setFirstOccupancy(null);
                setFinalOccupancy(null);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    };

    return (
        <Modal
            show={show}
            size="md"
            backdrop="static"
            className="pt-5 pb-2"
            style={{ zIndex: '1201' }}
            onHide={() => setShow(false)}
        >

            <Modal.Header closeButton />

            <Modal.Body style={{ overflow: "visible" }}>
                <form
                    className="row"
                    onSubmit={handleSubmit}
                >
                    <div className="col-md-12 mb-3">
                        <div className="form-group pb-3">
                            <label>Proposal Sign Date</label>
                            <DesktopDatePicker
                                className="form-control"
                                format='DD MMMM YYYY'
                                value={propSignDate && dayjs(propSignDate)}
                                onChange={(value) => setPropSignDate(dayjs(value).format('YYYY-MM-DD'))}
                                slotProps={{
                                    textField: {
                                        required: false,
                                    },
                                }}
                            />
                            {errors?.PropSignDate && <><br /><br /></>}
                            <span className='font-italic text-danger small'>{errors?.PropSignDate}</span>
                        </div>

                        <div className="form-group pb-3">
                            <label>Project Start Date</label>
                            <code>*</code>
                            <DesktopDatePicker
                                className="form-control"
                                format='DD MMMM YYYY'
                                value={projectStart && dayjs(projectStart)}
                                onChange={(value) => setProjectStart(dayjs(value).format('YYYY-MM-DD'))}
                                slotProps={{
                                    textField: {
                                        required: true,
                                    },
                                }}
                            />
                            {errors?.ProjectStartDate && <><br /><br /></>}
                            <span className='font-italic text-danger small'>{errors?.ProjectStartDate}</span>
                        </div>

                        <div className="form-group pb-3">
                            <label>Construction Start Date</label>
                            <code>*</code>
                            <DesktopDatePicker
                                className="form-control"
                                format='DD MMMM YYYY'
                                value={constructionStart && dayjs(constructionStart)}
                                onChange={(value) => setConstructionStart(dayjs(value).format('YYYY-MM-DD'))}
                                slotProps={{
                                    textField: {
                                        required: true,
                                    },
                                }}
                            />
                            {errors?.ConstructionStartDate && <><br /><br /></>}
                            <span className='font-italic text-danger small'>{errors?.ConstructionStartDate}</span>
                        </div>

                        <div className="form-group pb-3">
                            <label>First Occupancy Date</label>
                            <code>*</code>
                            <DesktopDatePicker
                                className="form-control"
                                format='DD MMMM YYYY'
                                value={firstOccupancy && dayjs(firstOccupancy)}
                                onChange={(value) => setFirstOccupancy(dayjs(value).format('YYYY-MM-DD'))}
                                slotProps={{
                                    textField: {
                                        required: true,
                                    },
                                }}
                            />
                            {errors?.FirstOccupancyDate && <><br /><br /></>}
                            <span className='font-italic text-danger small'>{errors?.FirstOccupancyDate}</span>
                        </div>

                        <div className="form-group pb-3">
                            <label>Final Occupancy Date</label>
                            <DesktopDatePicker
                                className="form-control"
                                format='DD MMMM YYYY'
                                value={finalOccupancy && dayjs(finalOccupancy)}
                                onChange={(value) => setFinalOccupancy(dayjs(value).format('YYYY-MM-DD'))}
                                slotProps={{
                                    textField: {
                                        required: false,
                                    },
                                }}
                            />
                            {errors?.FinalOccupancyDate && <><br /><br /></>}
                            <span className='font-italic text-danger small'>{errors?.FinalOccupancyDate}</span>
                        </div>

                        <u
                            className="text-primary"
                            style={{ cursor: 'pointer' }}
                            onClick={() => defaultDates()}
                        >
                            Fetch Old Dates
                        </u>

                    </div>

                    <div className="col-md-12">
                        <button
                            type="submit"
                            className="btn btn-success btn-block btn-flat"
                            disabled={loading}
                        >
                            {loading && <i className="fas fa-spinner fa-spin"></i>}
                            {loading && <span> Updating</span>}
                            {!loading && <span> Resume</span>}
                        </button>
                    </div>

                </form>

            </Modal.Body>
        </Modal>
    );
};

export default ProjectResume;