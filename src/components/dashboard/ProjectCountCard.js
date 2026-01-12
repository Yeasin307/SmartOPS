import { memo, useState, useEffect, useMemo } from 'react';
import moment from 'moment';
import Spinner from 'react-bootstrap/Spinner';
import ProjectCountDetails from './ProjectCountDetails';
// import { get } from "../../utils/httpHelper";
import useProjectCount from '../../hooks/useProjectCount';
import getProjectMetrices from '../../assets/data/project/project-metrices.json';

const ProjectCountCard = ({ myTasks, taskCardLoading }) => {
    const [projects, setProjects] = useState([]);
    const [modalTitle, setModalTitle] = useState("");
    const [modalData, setModalData] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [projectCardLoading, setProjectCardLoading] = useState(false);
    const countedProjects = useProjectCount(projects);

    const taskData = useMemo(() => [
        {
            type: "Overdue Tasks",
            count: myTasks?.filter(task => task.status !== 'NOT_REQUIRED' && task.status !== 'COMPLETED' && (moment().isAfter(task.dueDate, 'day') && moment().isSameOrBefore(task.deadline, 'day'))).length
        },
        {
            type: "Critical Tasks",
            count: myTasks?.filter(task => task.status !== 'NOT_REQUIRED' && task.status !== 'COMPLETED' && (moment().isSameOrAfter(task.deadline, 'day'))).length
        }
    ], [myTasks]);

    useEffect(() => {
        let timer;
        (async () => {
            setProjectCardLoading(true);
            // const res = await get("/api/Project/ProjectMetricsByUser");
            setProjects(getProjectMetrices.data);
            timer = setTimeout(() => {
                setProjectCardLoading(false);
            }, 2000);
        })();

        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            <div className='row'>
                {projectCardLoading && Array(4).fill(1).map((number, i) =>
                    <div className='col-2' key={i}>
                        <div
                            className='card d-flex justify-content-center align-items-center'
                            style={{
                                backgroundColor: '#006666',
                                border: '2px solid black',
                                borderRadius: '20px',
                                height: '132px'
                            }}
                        >
                            <Spinner animation="grow" variant='info' />
                        </div>
                    </div>
                )}
                {!projectCardLoading && countedProjects?.map((projects, i) =>
                    <div className='col-2' key={i}>
                        <div
                            className="card text-center text-white p-3"
                            style={{
                                backgroundColor: '#006666',
                                border: '2px solid black',
                                borderRadius: '20px',
                                height: '132px',
                                cursor: 'pointer'
                            }}
                            onClick={() => {
                                setModalTitle(projects.type);
                                setModalData(projects.data);
                                setModalOpen(true);
                            }}
                        >
                            <div
                                style={{
                                    height: '100px',
                                    overflow: 'hidden',
                                    fontWeight: '500'
                                }}
                            >
                                {projects.type}
                            </div>
                            <div
                                style={{
                                    height: '32px',
                                    fontWeight: '600'
                                }}
                            >
                                {projects.data?.length}
                            </div>
                        </div>
                    </div>
                )}
                {taskCardLoading && Array(2).fill(1).map((number, i) =>
                    <div className='col-2' key={i}>
                        <div
                            className='card d-flex justify-content-center align-items-center'
                            style={{
                                border: '2px solid #006666',
                                borderRadius: '20px',
                                height: '132px'
                            }}
                        >
                            <Spinner animation="grow" variant='info' />
                        </div>
                    </div>
                )}
                {!taskCardLoading && taskData?.map((count, i) =>
                    <div className='col-2' key={i}>
                        <div
                            className='card text-center p-3'
                            style={{
                                border: '2px solid #006666',
                                borderRadius: '20px',
                                height: '132px'
                            }}
                        >
                            <div
                                style={{
                                    height: '100px',
                                    overflow: 'hidden',
                                    fontWeight: '500'
                                }}
                            >
                                {count.type}
                            </div>
                            <div
                                style={{
                                    height: '32px',
                                    fontWeight: '600'
                                }}
                            >
                                {count.count}
                            </div>
                        </div>
                    </div>
                )}
            </div >

            {modalOpen &&
                <ProjectCountDetails
                    modalOpen={modalOpen}
                    setModalOpen={setModalOpen}
                    modalTitle={modalTitle}
                    modalData={modalData}
                />
            }

        </>
    );
};

export default memo(ProjectCountCard);