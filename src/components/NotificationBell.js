import { toast } from "react-toastify";
import { get, put } from "../utils/httpHelper";

const NotificationBell = ({
    parentTaskGuid,
    task,
    setTask
}) => {

    const notifySuccess = (message) => toast.success(message);
    const notifyError = (message) => toast.error(message);

    const askToComplete = async (e) => {
        e.preventDefault();
        try {
            const res = await put(`/api/Task/${parentTaskGuid}/AskToComplete`, {});
            if (res?.success === true) {
                const taskRes = await get(`/api/Task/${task.guid}`);
                setTask(taskRes?.data);
                notifySuccess('Notified');
            }
        } catch (error) {
            notifyError('Could not notify');
        }
    };
    return (
        <i
            title="Send a reminder"
            className='text-warning fas fa-bell fa-2x pl-3'
            style={{ cursor: 'pointer' }}
            onClick={askToComplete}
        />
    );
};

export default NotificationBell;