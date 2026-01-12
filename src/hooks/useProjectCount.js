import { useMemo, useState } from 'react';
import dayjs from 'dayjs';

const useProjectCount = (projects) => {
    const [countedProjects, setCountedProjects] = useState([]);

    useMemo(() => {
        setCountedProjects([
            {
                type: "Total Active Projects",
                data: projects,
            },
            {
                type: "Projects On Hold",
                data: projects?.filter(project => project.stage === 'On_Hold')
            },
            {
                type: "Projects Occupying in the 6 Months",
                data: projects?.filter(project => !dayjs(project?.projectInformation?.firstOccupancyDate).isAfter(dayjs().add(6, 'month')))
            },
            {
                type: "Project with Not Assigned Tasks",
                data: projects?.filter(project => project.tasksNotAssigned)
            }
        ]);
    }, [projects]);

    return countedProjects;
};

export default useProjectCount;