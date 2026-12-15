import LoginForm from '../../components/LoginForm';

export default function StaffLogin() {
  return (
    <LoginForm
      portal="staff"
      title="Staff / Admin login"
      subtitle="For bank staff and administrators only."
    />
  );
}