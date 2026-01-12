import { Modal } from "react-bootstrap";
import Moment from "react-moment";

const ProjectDefaultSettings = ({
    showDefSet,
    setShowDefSet,
    project
}) => {
    return (
        <div>
            <Modal
                size="md"
                show={showDefSet}
                className="pt-5 pb-2"
                backdrop="static"
                style={{ zIndex: '1201' }}
                onHide={() => setShowDefSet(false)}
            >
                <Modal.Header closeButton />
                <Modal.Body>
                    <div className='row text-center'>

                        <div className='col-md-6'>
                            <b>Construction Start Date</b>
                            <p>
                                {project?.projectInformation?.constructionStartDate &&
                                    <Moment format="DD MMM YYYY">
                                        {project.projectInformation.constructionStartDate}
                                    </Moment>
                                }
                            </p>
                        </div>

                        <div className='col-md-6'>
                            <b>Staged Construction Start Date</b>
                            <p>
                                {project?.projectInformation?.stagedConstructionStartDate &&
                                    <Moment format="DD MMM YYYY">
                                        {project.projectInformation.stagedConstructionStartDate}
                                    </Moment>
                                }
                            </p>
                        </div>

                        <div className='col-md-6'>
                            <b>First Occupancy Date</b>
                            <p>
                                {project?.projectInformation?.firstOccupancyDate &&
                                    <Moment format="DD MMM YYYY">
                                        {project.projectInformation.firstOccupancyDate}
                                    </Moment>
                                }
                            </p>
                        </div>

                        <div className='col-md-6'>
                            <b>Staged First Occupancy Date</b>
                            <p>
                                {project?.projectInformation?.stagedFirstOccupancyDate &&
                                    <Moment format="DD MMM YYYY">
                                        {project.projectInformation.stagedFirstOccupancyDate}
                                    </Moment>
                                }
                            </p>
                        </div>

                        <div className='col-md-6'>
                            <b>Project Start Date</b>
                            <p>
                                {project?.projectInformation?.projectStartDate &&
                                    <Moment format="DD MMM YYYY">
                                        {project.projectInformation.projectStartDate}
                                    </Moment>
                                }
                            </p>
                        </div>

                        <div className='col-md-6'>
                            <b>Staged Project Start Date</b>
                            <p>
                                {project?.projectInformation?.stagedProjectStartDate &&
                                    <Moment format="DD MMM YYYY">
                                        {project.projectInformation.stagedProjectStartDate}
                                    </Moment>
                                }
                            </p>
                        </div>

                    </div>
                </Modal.Body>
            </Modal>
        </div>
    )
}

export default ProjectDefaultSettings;