import { useState, useEffect } from 'react';
import { useMsal } from "@azure/msal-react";
import { Button, Modal } from 'react-bootstrap';
import { Tooltip } from "@mui/material";
import { loginRequest } from "../utils/authConfig";
import LoginImage from '../assets/images/smart-appartment.jpeg';
import logo from '../assets/images/smartops-logo.png';

const Login = () => {
    const [isHover, setIsHover] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [title, setTitle] = useState("Click To Copy");
    const { instance } = useMsal();

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowModal(true);
        }, 500);

        return () => clearTimeout(timer);
    }, []);

    const handleMouseEnter = () => {
        setIsHover(true);
    };
    const handleMouseLeave = () => {
        setIsHover(false);
    };

    const handleTooltipOpen = (text) => {
        navigator.clipboard.writeText(text);
        setTitle("Copied");
    };

    const handleTooltipClose = () => {
        setTimeout(() => {
            setTitle("Click To Copy");
        }, 100);
    };

    const style = {
        color: '#ffffff',
        paddingTop: '6px',
        paddingBottom: '6px',
        backgroundColor: isHover ? 'rgba(0, 87, 129, .75)' : 'rgba(0, 87, 129, 1)'
    }

    return (
        <>
            <div className='container-fluid'>
                <div className='row'>

                    <div className='col vh-100 d-none d-lg-block'>
                        <img
                            src={LoginImage}
                            alt="LoginImage"
                            className='h-100 w-100'
                        />
                    </div>

                    <div className='col vh-100 d-flex justify-content-center align-items-center bg-dark'>
                        <div className='w-50'>
                            <div className='d-flex justify-content-center align-items-center mb-3'>
                                <img className='w-75' src={logo} alt="SmartOPS" />
                            </div>
                            <Button
                                className='w-100 border border-0 rounded mb-2'
                                style={style}
                                onMouseEnter={handleMouseEnter}
                                onMouseLeave={handleMouseLeave}
                                onClick={() => instance.loginRedirect(loginRequest).catch((error) => console.log(error))}
                            >
                                Sign In
                            </Button>
                            <p className='text-center'>
                                Copyright © 2025
                                <a
                                    href="https://smart-one.ca/"
                                    target='_blank'
                                    rel="noreferrer"
                                    className='ml-1'
                                >
                                    SmartONE Solutions
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <Modal
                size="md"
                show={showModal}
                className=""
                backdrop="static"
                onHide={() => setShowModal(false)}
            >
                <Modal.Header closeButton >
                    <Modal.Title><b>Please use the credentials below to log in</b></Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <div>
                        <b>Email: demo@yeasinhossen173outlook.onmicrosoft.com&emsp;</b>
                        <Tooltip
                            arrow
                            title={title}
                            onClose={handleTooltipClose}
                        >
                            <i
                                className="far fa-copy"
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleTooltipOpen("demo@yeasinhossen173outlook.onmicrosoft.com")}
                            />
                        </Tooltip>
                    </div>
                    <div>
                        <b>Password: Yeasin@173&emsp;</b>
                        <Tooltip
                            arrow
                            title={title}
                            onClose={handleTooltipClose}
                        >
                            <i
                                className="far fa-copy"
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleTooltipOpen("Yeasin@173")}
                            />
                        </Tooltip>
                    </div>
                    <br />
                    <div>
                        <b>This site is designed for desktop and laptop use. It is not optimized for mobile devices or tablets.</b>
                        <br />
                        <b>Additionally, it is a demo site. It isn't the real application. You can't create, update, or delete any data.</b>
                    </div>
                </Modal.Body>
            </Modal>
        </>
    );
};

export default Login;