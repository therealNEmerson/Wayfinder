import { render } from '@testing-library/react-native';
import App from '../App';

describe('App', () => {
  it('renders the Wayfinder starter screen', async () => {
    const { getByRole, getByText } = await render(<App />);

    expect(getByRole('header', { name: 'Wayfinder' })).toBeTruthy();
    expect(getByText('Campus wayfinding starts here.')).toBeTruthy();
  });
});
