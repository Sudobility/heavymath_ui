import { type FC, useMemo, useCallback } from 'react';
import {
  AuthStatus as SudobilityAuthStatus,
  ChainType,
} from '@sudobility/types';
import { copyText } from '@sudobility/ui/components';
import { useIcon, useNavigation, useTexts } from '../host';
import { WalletDropdownMenu } from '@sudobility/ui/components/web3';
import { AuthStatus } from '@sudobility/heavymath_lib';

export interface ConnectedWalletMenuProps {
  walletAddress: string;
  authStatus: AuthStatus;
  onDisconnect: () => void;
}

/**
 * ConnectedWalletMenu - Wallet dropdown menu component
 *
 * Displays wallet address, status badges, and a dropdown menu with actions
 * like copy address, profile, favorites, dealer, bets, and disconnect.
 */
const ConnectedWalletMenu: FC<ConnectedWalletMenuProps> = ({
  walletAddress,
  authStatus,
  onDisconnect,
}) => {
  const texts = useTexts();
  const { go } = useNavigation();
  const copyIcon = useIcon('copy');
  const profileIcon = useIcon('profile');
  const favoriteIcon = useIcon('favorite');
  const dealerIcon = useIcon('dealer');
  const portfolioIcon = useIcon('portfolio');
  const settingsIcon = useIcon('settings');
  const disconnectIcon = useIcon('disconnect');

  const handleCopyAddress = useCallback(async () => {
    if (walletAddress) {
      try {
        await copyText(walletAddress);
      } catch (error) {
        console.error('Failed to copy address:', error);
      }
    }
  }, [walletAddress]);

  const handleDisconnect = useCallback(() => {
    onDisconnect();
    go('/');
  }, [onDisconnect, go]);

  const menuItems = useMemo(() => {
    const separator = (id: string) => ({
      id,
      label: '',
      onClick: () => {},
      separator: true,
    });
    return [
      {
        id: 'copy-address',
        label: texts.wallet.copyAddress,
        icon: copyIcon,
        onClick: handleCopyAddress,
      },
      separator('separator-1'),
      {
        id: 'profile',
        label: texts.wallet.profile,
        icon: profileIcon,
        onClick: () => go('/profile'),
      },
      {
        id: 'favorites',
        label: texts.wallet.favorites,
        icon: favoriteIcon,
        onClick: () => go('/favorites'),
      },
      {
        id: 'dealer',
        label: texts.wallet.dealer,
        icon: dealerIcon,
        onClick: () => go('/dealer'),
      },
      {
        id: 'portfolio',
        label: texts.wallet.portfolio,
        icon: portfolioIcon,
        onClick: () => go('/portfolio'),
      },
      {
        id: 'settings',
        label: texts.wallet.settings,
        icon: settingsIcon,
        onClick: () => go('/settings'),
      },
      separator('separator-2'),
      {
        id: 'disconnect',
        label: texts.buttons.disconnect,
        icon: disconnectIcon,
        onClick: handleDisconnect,
      },
    ];
  }, [
    texts,
    go,
    handleCopyAddress,
    handleDisconnect,
    copyIcon,
    profileIcon,
    favoriteIcon,
    dealerIcon,
    portfolioIcon,
    settingsIcon,
    disconnectIcon,
  ]);

  // Map our AuthStatus to @sudobility/types AuthStatus
  const mappedAuthStatus = useMemo(() => {
    switch (authStatus) {
      case AuthStatus.Verified:
        return SudobilityAuthStatus.VERIFIED;
      case AuthStatus.Connected:
        return SudobilityAuthStatus.CONNECTED;
      default:
        return SudobilityAuthStatus.DISCONNECTED;
    }
  }, [authStatus]);

  return (
    <WalletDropdownMenu
      walletAddress={walletAddress}
      authStatus={mappedAuthStatus}
      chainType={ChainType.EVM}
      menuItems={menuItems}
      statusLabels={{
        verified: texts.wallet.statusVerified,
        connected: texts.wallet.statusConnected,
        disconnected: texts.wallet.statusDisconnected,
      }}
    />
  );
};

export default ConnectedWalletMenu;
