import Nav from '../components/Nav'
import { useRef, useState } from 'react'
import { useCookies } from 'react-cookie'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'https://dating-app-project-backend.onrender.com'
const MAX_PHOTO_SIZE = 5 * 1024 * 1024
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const OnBoarding = () => {
    const [cookies] = useCookies(['UserId'])
    const navigate = useNavigate()
    const fileInputRef = useRef(null)
    const [photoName, setPhotoName] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [formData, setFormData] = useState({
        user_id: cookies.UserId,
        first_name: '',
        dob_day: '',
        dob_month: '',
        dob_year: '',
        show_gender: false,
        gender_identity: 'man',
        gender_interest: 'woman',
        url: '',
        about: '',
        matches: []
    })

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (isSubmitting) return
        if (!formData.url) {
            setError('Please upload a profile photo from your device.')
            return
        }

        setError('')
        setIsSubmitting(true)
        try {
            await axios.put(`${API_URL}/user`, { formData }, { timeout: 60000 })
            navigate('/dashboard')
        } catch (requestError) {
            console.error('Unable to save profile:', requestError)
            setError(requestError.response?.data?.message || 'Could not save your profile. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleChange = (event) => {
        const { name, type, value, checked } = event.target
        setFormData((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value
        }))
    }

    const handlePhotoChange = (event) => {
        const file = event.target.files?.[0]
        if (!file) return

        if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
            setError('Choose a JPG, PNG, or WebP image.')
            event.target.value = ''
            return
        }
        if (file.size > MAX_PHOTO_SIZE) {
            setError('Your photo must be 5 MB or smaller.')
            event.target.value = ''
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            setFormData((previous) => ({ ...previous, url: reader.result }))
            setPhotoName(file.name)
            setError('')
        }
        reader.onerror = () => setError('The selected photo could not be read. Please choose another file.')
        reader.readAsDataURL(file)
    }

    const removePhoto = () => {
        setFormData((previous) => ({ ...previous, url: '' }))
        setPhotoName('')
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    return (
        <>
            <Nav minimal={true} setShowModal={() => { }} showModal={false} />
            <div className="onboarding">
                <h2>CREATE YOUR PROFILE</h2>

                <form onSubmit={handleSubmit}>
                    <section>
                        <label htmlFor="first_name">First Name</label>
                        <input id="first_name" type="text" name="first_name" placeholder="First Name"
                            required value={formData.first_name} onChange={handleChange} />

                        <label>Birthday</label>
                        <div className="multiple-input-container">
                            <input id="dob_day" type="number" name="dob_day" placeholder="DD" min="1" max="31"
                                required value={formData.dob_day} onChange={handleChange} />
                            <input id="dob_month" type="number" name="dob_month" placeholder="MM" min="1" max="12"
                                required value={formData.dob_month} onChange={handleChange} />
                            <input id="dob_year" type="number" name="dob_year" placeholder="YYYY" min="1900"
                                required value={formData.dob_year} onChange={handleChange} />
                        </div>

                        <label>Gender</label>
                        <div className="multiple-input-container">
                            {['man', 'woman', 'more'].map((gender) => (
                                <span key={gender}>
                                    <input id={`gender-${gender}`} type="radio" name="gender_identity" value={gender}
                                        onChange={handleChange} checked={formData.gender_identity === gender} />
                                    <label htmlFor={`gender-${gender}`}>{gender[0].toUpperCase() + gender.slice(1)}</label>
                                </span>
                            ))}
                        </div>

                        <label htmlFor="show-gender">Show Gender on my Profile</label>
                        <input id="show-gender" type="checkbox" name="show_gender"
                            onChange={handleChange} checked={formData.show_gender} />

                        <label>Show Me</label>
                        <div className="multiple-input-container">
                            {['man', 'woman', 'everyone'].map((gender) => (
                                <span key={gender}>
                                    <input id={`interest-${gender}`} type="radio" name="gender_interest" value={gender}
                                        onChange={handleChange} checked={formData.gender_interest === gender} />
                                    <label htmlFor={`interest-${gender}`}>{gender[0].toUpperCase() + gender.slice(1)}</label>
                                </span>
                            ))}
                        </div>

                        <label htmlFor="about">About me</label>
                        <textarea id="about" name="about" required placeholder="Tell people a little about yourself..."
                            value={formData.about} onChange={handleChange} rows="4" />
                        <button className="primary-button onboarding-submit" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving profile…' : 'Complete profile'}
                        </button>
                    </section>

                    <section className="profile-photo-section">
                        <h3>Profile photo</h3>
                        <p className="photo-help">Choose a clear photo from your device or computer. JPG, PNG, or WebP · up to 5 MB.</p>
                        <input
                            ref={fileInputRef}
                            className="profile-photo-input"
                            type="file"
                            id="profile-photo"
                            name="profile-photo"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoChange}
                            aria-describedby="photo-guidance"
                        />
                        <label className="photo-upload-button" htmlFor="profile-photo">
                            <span aria-hidden="true">↑</span> Choose photo
                        </label>
                        <p id="photo-guidance" className="photo-file-name">{photoName || 'No photo selected'}</p>
                        <div className="photo-container">
                            {formData.url ? (
                                <img src={formData.url} alt="Selected profile preview" />
                            ) : (
                                <div className="photo-placeholder">
                                    <span aria-hidden="true">＋</span>
                                    <strong>Your photo preview</strong>
                                    <small>Upload a photo to see how your profile will look.</small>
                                </div>
                            )}
                        </div>
                        {formData.url && (
                            <button className="remove-photo-button" type="button" onClick={removePhoto}>Remove photo</button>
                        )}
                        {error && <p className="error-message" role="alert">{error}</p>}
                    </section>
                </form>
            </div>
        </>
    )
}

export default OnBoarding
