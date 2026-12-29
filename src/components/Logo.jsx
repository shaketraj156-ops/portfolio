export default function Logo({ className = 'h-11 w-11' }) {
  return <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className={className} />;
}
