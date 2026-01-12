import { useState, useEffect } from "react";
import { Button, Modal } from "react-bootstrap";
import ClearIcon from '@mui/icons-material/Clear';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ReactHtmlParser from 'react-html-parser';
import Moment from "react-moment";
import { get, put, del } from "../../utils/httpHelper";
import useAuth from "../../hooks/useAuth";
import getNotifications from "../../assets/data/dashboard/notifications.json";

const Notifications = ({
  setTask,
  setSubTasks,
  setProjectGuid,
  setShowTask,
  setShowSubTask
}) => {
  const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [modal, setModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let timer;
    (async () => {
      setLoading(true);
      // const res = await get("/api/AppNotification");
      setNotifications(getNotifications.data);
      timer = setTimeout(() => {
        setLoading(false);
      }, 2000);
    })();

    return () => clearTimeout(timer);
  }, []);

  const deleteNotification = async (guid) => {
    try {
      const res = await del(`/api/AppNotification/${guid}`);
      if (res === true) {
        setNotifications(current =>
          current.filter(notification => {
            return notification.guid !== guid;
          }),
        );
      }
    } catch (error) {
      setColor("error");
      setSeverity("error");
      setAlertMessage('Something went wrong!');
      setAlert(true);
    }
  };

  const viewNotification = async (guid, url) => {
    try {
      const res = await put(`/api/AppNotification/${guid}/markasread`, {});
      if (res === true) {
        const newState = notifications.map(notification => {
          if (notification.guid === guid) {
            return { ...notification, isRead: true };
          }
          return notification;
        });
        setNotifications(newState);
      }

      let constructURL = new URL(window.location.href + url.slice(1));
      let params = new URLSearchParams(constructURL.search);
      const projectGuid = url.slice(12, 48);
      const taskGuid = params.get('__ref_task');
      const taskType = params.get('task_type');

      if (taskType === 'SUBTASK') {
        const taskRes = await get(`/api/Task/${taskGuid}`);
        const subTasksRes = await get(`/api/Task/${taskRes?.data?.rootTask?.guid}`);
        setTask({
          guid: taskGuid,
          rootTask: taskRes?.data?.rootTask,
          task_type: taskType
        });
        setProjectGuid(projectGuid);
        setSubTasks(subTasksRes?.data?.subTasks);
        setShowSubTask(true);
      } else {
        setTask({
          guid: taskGuid,
          project: { guid: projectGuid },
          task_type: taskType
        });
        setShowTask(true);
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        setModal(true);
      } else {
        setColor("error");
        setSeverity("error");
        setAlertMessage('Something went wrong!');
        setAlert(true);
      }
    }
  };

  const bookmarkNotification = async (guid, isStarred) => {
    try {
      const res = await put(`/api/AppNotification/${guid}/markstarred`, {});
      if (res === true) {
        const newState = notifications.map(notification => {
          if (notification.guid === guid) {
            return { ...notification, isStarred };
          }
          return notification;
        });
        setNotifications(newState);
      }
    } catch (error) {
      setColor("error");
      setSeverity("error");
      setAlertMessage('Something went wrong!');
      setAlert(true);
    }
  };

  return (
    <>
      <div className='card'>

        <div className="card-header text-center">
          <h4>Notifications <span className="text-danger">({notifications.filter(notification => !notification.isRead).length} New)</span></h4>
        </div>

        <div className="card-body text-center">
          {loading ?
            <span className="text-center">Loading...</span>
            :
            <div className="notification-box text-sm">
              {notifications?.map(notification => {
                return (
                  <div
                    key={notification.guid}
                    className={notification.isRead === true ? "notification-box-viewed" : "notification-box-unseen"}
                  >
                    <div className="dropdown-divider"></div>

                    <span style={{ cursor: 'pointer' }}>
                      <div className="row px-2 d-flex justify-content-center align-items-center ">

                        <div className="col-2">
                          <i
                            title="Delete"
                            className="fas fa-trash mr-2 text-danger"
                            onClick={() => deleteNotification(notification.guid)}
                          />

                          {notification.isStarred === true ?
                            <i
                              title="Unbookmark"
                              className="fas fa-star mr-2 text-warning"
                              onClick={() => bookmarkNotification(notification.guid, false)}
                            />
                            :
                            <i
                              title="Bookmark"
                              className="fas fa-star mr-2 text-secondary"
                              onClick={() => bookmarkNotification(notification.guid, true)}
                            />}
                        </div>

                        <div className="col-10">
                          <div
                            className="word-wrap"
                            onClick={() => {
                              viewNotification(notification.guid, notification.url);
                            }}
                          >
                            {ReactHtmlParser(notification.message)}
                          </div>

                          <div className="float-right text-muted text-sm">
                            <small>
                              {notification.createdAt &&
                                <Moment format="DD-MMM-YYYY H:mm:ss">
                                  {notification.createdAt}
                                </Moment>}
                            </small>
                          </div>
                        </div>

                      </div>
                    </span>

                  </div>
                );
              })}
            </div>}

        </div>

      </div>

      <Modal
        size="sm"
        show={modal}
        className="my-5 py-5"
        backdrop='static'
        style={{ zIndex: '1201' }}
      >

        <Modal.Body className="text-center bg-red">
          <HighlightOffIcon sx={{ color: 'white', fontSize: '60px' }} />
        </Modal.Body>

        <Modal.Footer
          className="border-top-0 center text-center pt-1 mt-0"
          style={{ color: '#000028' }}
        >
          <h5 className='m-0 text-bold'>Error!</h5>
          <small>The resource might have been deleted</small>
          <Button
            style={{
              width: '150px',
              backgroundColor: '#000028',
              border: 'none',
              marginTop: '6px'
            }}
            onClick={() => setModal(false)}
          >
            <ClearIcon /> Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Notifications;