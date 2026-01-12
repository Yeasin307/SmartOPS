import { useState } from "react";
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { DesktopDatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import { get, post } from '../../../utils/httpHelper';
import useAuth from "../../../hooks/useAuth";

const SlaCreate = ({
    myPermissions,
    createMode,
    setCreateMode,
    projectGuid,
    setProject,
    slas,
    setSlas,
    setValue }) => {
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [termName, setTermName] = useState("");
    const [termDescription, setTermDescription] = useState("");
    const [agreementSigned, setAgreementSigned] = useState(true);
    const [slaSignedDate, setSlaSignedDate] = useState(null);
    const [slaExpiryDate, setSlaExpiryDate] = useState(null);
    const [termMonths, setTermMonths] = useState(0);
    const [termYears, setTermYears] = useState(0);
    const [termLength, setTermLength] = useState(0);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (event, newAgreementSigned) => {
        setAgreementSigned(newAgreementSigned);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await post("/api/Sla/Create",
                {
                    projectGuid,
                    agreementSigned,
                    termName,
                    termDescription,
                    slaSignedDate,
                    termLength,
                    slaExpiryDate
                });
            if (res?.success === true) {
                setLoading(false);
                setTermName("");
                setTermDescription("");
                setAgreementSigned(true);
                setSlaSignedDate(null);
                setSlaExpiryDate(null);
                setTermMonths(0);
                setTermYears(0);
                setTermLength(0);
                setSlas([...slas, res.data]);
                setCreateMode(false);
                setValue(slas.length);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Sla Created Successfully");
                setAlert(true);
                const projectRes = await get(`/api/Project/${projectGuid}`);
                setProject(projectRes?.data);
            }
            else {
                setLoading(false);
                setColor("error");
                setSeverity("error");
                setAlertMessage(res?.message);
                setAlert(true);
            }
        } catch (error) {
            setLoading(false);
            setErrors(error?.response?.data?.errors);
            setColor("error");
            setSeverity("error");
            setAlertMessage(error?.response?.data?.message);
            setAlert(true);
        }
    }

    const handleSetTermLength = (termMonths, termYears) => {
        const months = parseFloat(termMonths);
        const years = parseFloat(termYears);
        let totalMonths = 0;

        if (!isNaN(months) && !isNaN(years)) {
            totalMonths = months + (years * 12);
            setTermLength(totalMonths);
        }
        else if (!isNaN(months) && isNaN(years)) {
            totalMonths = months;
            setTermLength(totalMonths);
        }
        else if (isNaN(months) && !isNaN(years)) {
            totalMonths = years * 12;
            setTermLength(totalMonths);
        }
        else {
            setTermLength(totalMonths);
        }

        autoAssignExpiryDate(slaSignedDate, totalMonths);
    }

    const autoAssignExpiryDate = (signedDate, months) => {
        if (signedDate && months) {
            const date = new Date(signedDate);
            date.setMonth(date.getMonth() + Number(months));
            date.setDate(date.getDate() - 1);
            setSlaExpiryDate(dayjs(date).format('YYYY-MM-DD'));
        }
        else {
            setSlaExpiryDate(null);
        }
    }

    return (
        <Box
            sx={{ p: 3 }}
            hidden={!myPermissions.some(i => i.name === "CreateSla")}
        >
            {createMode &&
                <form onSubmit={handleCreate}>

                    <div className="mt-4">
                        <div className="row">
                            <label className="col-4">Term Name</label>
                            <input
                                className="col-4"
                                value={termName}
                                onChange={(e) => setTermName(e.target.value)}
                            />
                        </div>
                        <span className='font-italic text-danger small'>{errors?.TermName}</span>
                    </div>

                    <div className="mt-4">
                        <div className="row">
                            <label className="col-4">Agreement Signed</label>
                            <ToggleButtonGroup
                                size="small"
                                color="primary"
                                aria-label="Platform"
                                className="col-4 pl-0 pr-0"
                                fullWidth
                                exclusive
                                value={agreementSigned}
                                onChange={handleChange}
                            >
                                <ToggleButton value={true}>Yes</ToggleButton>
                                <ToggleButton value={false}>No</ToggleButton>
                            </ToggleButtonGroup>
                        </div>
                        <span className='font-italic text-danger small'>{errors?.AgreementSigned}</span>
                    </div>

                    <div className="mt-4">
                        <div className="row">
                            <label className="col-4">Effective Date</label>
                            <DesktopDatePicker
                                className="form-control col-4 mui-datepicker-padding"
                                format='DD MMMM YYYY'
                                value={slaSignedDate && dayjs(slaSignedDate)}
                                onChange={(value) => {
                                    setSlaSignedDate(dayjs(value).format('YYYY-MM-DD'));
                                    autoAssignExpiryDate(dayjs(value).format('YYYY-MM-DD'), termLength);
                                }}
                            />
                        </div>
                        <span className='font-italic text-danger small'>{errors?.SlaSignedDate}</span>
                    </div>

                    <div className="mt-4">
                        <div className="row">
                            <label className="col-4">Enter Term Length</label>
                            <input
                                className="col-1"
                                type="number"
                                step={1}
                                min={0}
                                value={termYears}
                                onChange={(e) => {
                                    setTermYears(e.target.value);
                                    handleSetTermLength(termMonths, e.target.value);
                                }}
                            />
                            <label className="col-1 ml-3 mt-1">Years</label>
                            <input
                                className="col-1"
                                type="number"
                                step={1}
                                min={0}
                                max={12}
                                value={termMonths}
                                onChange={(e) => {
                                    setTermMonths(e.target.value);
                                    handleSetTermLength(e.target.value, termYears);
                                }}
                            />
                            <label className="col-1 ml-3 mt-1">Months</label>
                        </div>
                        <span className='font-italic text-danger small'>{errors?.TermLength}</span>
                    </div>

                    <div className="mt-4">
                        <div className="row">
                            <label className="col-4">Expiry Date</label>
                            <DesktopDatePicker
                                disabled
                                className="form-control col-4 mui-datepicker-padding"
                                format='DD MMMM YYYY'
                                value={slaExpiryDate && dayjs(slaExpiryDate)}
                                onChange={(value) => setSlaExpiryDate(dayjs(value).format('YYYY-MM-DD'))}
                            />
                        </div>
                        <span className='font-italic text-danger small'>{errors?.SlaExpiryDate}</span>
                    </div>

                    <div className="mt-4">
                        <div className="row">
                            <label className="col-4">Term Description</label>
                            <textarea
                                className="col-4"
                                value={termDescription}
                                onChange={(e) => setTermDescription(e.target.value)}
                            />
                        </div>
                        <span className='font-italic text-danger small'>{errors?.TermDescription}</span>
                    </div>

                    <div className="row mt-4">
                        <button
                            type="submit"
                            className="btn btn-primary offset-6 col-2"
                            disabled={loading}
                        >
                            {loading && <i className="fas fa-spinner fa-spin"></i>}
                            {loading && <span> Creating</span>}
                            {!loading && <span> Create</span>}
                        </button>
                    </div>

                </form>
            }
        </Box>
    );
};

export default SlaCreate;