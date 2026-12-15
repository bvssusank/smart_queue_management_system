import { Link } from 'react-router-dom';
import LoginForm from '../../components/LoginForm';

export default function CustomerLogin() {
  return (
    <LoginForm
      portal="customer"
      title="Customer login"
      subtitle="Sign in to get your queue token."
      footer={
        <>
          New here?{' '}
          <Link to="/customer/register" className="font-semibold text-brand-dark hover:underline">
            Create an account
          </Link>
        </>
      }
    />
  );
}