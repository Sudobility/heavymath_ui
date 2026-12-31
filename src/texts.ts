/**
 * Every string the components show, in English. A host app overrides any of
 * them through `HeavymathUiProvider texts` (usually built from its i18n);
 * the components never import an i18n library.
 *
 * Groups follow the first segment of the apps' i18n keys (`markets`,
 * `discussion`, `dealer`, ...). A text that takes values uses `{name}`
 * placeholders and is filled with `fill()`.
 */
export interface HeavymathTexts {
  browserCompatibility: {
    extensionsNotSupported: string;
    useChromeForSolana: string;
  };
  buttons: {
    disconnect: string;
  };
  common: {
    loading: string;
    pendingEllipsis: string;
  };
  dashboard: {
    nftsHasPermissions: string;
    nftsNoPermissions: string;
    nftsTitle: string;
    nftsTokenId: string;
  };
  dealer: {
    accessRequired: string;
    accessRequiredDescription: string;
    browseSports: string;
    getDealerNft: string;
    marketCountOne: string;
    marketCountOther: string;
    marketsBySport: string;
    noPermission: string;
    noSportsMarkets: string;
    selectNFT: string;
    tokenLabel: string;
  };
  discussion: {
    closed: string;
    commentDeleted: string;
    delete: string;
    loadMore: string;
    moderationError: string;
    noComments: string;
    nothingToPreview: string;
    postComment: string;
    preview: string;
    reply: string;
    replyingTo: string;
    signInToComment: string;
    timeDaysAgo: string;
    timeHoursAgo: string;
    timeJustNow: string;
    timeMinutesAgo: string;
    write: string;
  };
  errors: {
    solanaNotSupported: string;
    defaultSigningError: string;
    failedToConnect: string;
    signingCanceled: string;
  };
  fallbacks: {
    marketWithId: string;
    teamWithId: string;
    tournamentWithId: string;
    unknownWallet: string;
  };
  favorites: {
    add: string;
    remove: string;
  };
  inlineCreateMarket: {
    condition: string;
    descriptionSingle: string;
    descriptionVs: string;
    doesNotScore: string;
    doesNotWin: string;
    doesNotWinBy: string;
    drawsOrLoses: string;
    market: string;
    scoresAtLeast: string;
    scoresAtMost: string;
    scoresExactly: string;
    scoresFewerThan: string;
    scoresMoreThan: string;
    titleOnDate: string;
    titleScore: string;
    titleWinloss: string;
    wins: string;
    winsByAtLeast: string;
    winsByAtMost: string;
    winsByExactly: string;
    winsByFewerThan: string;
    winsByMoreThan: string;
    winsOrDraws: string;
  };
  market: {
    conditionAbsolute: string;
    conditionConditionType: string;
    conditionDoesNotWin: string;
    conditionDrawOrLose: string;
    conditionExpectation: string;
    conditionMatchScore: string;
    conditionOperator: string;
    conditionOutcome: string;
    conditionRelative: string;
    conditionScoreType: string;
    conditionValue: string;
    conditionWin: string;
    conditionWinLoss: string;
    conditionWinOrDraw: string;
    conditionWins: string;
    conditionScore: string;
    conditionTournament: string;
    dealer: string;
    openForPredictions: string;
  };
  markets: {
    create: string;
    createMarket: string;
    createTournamentMarket: string;
    createTournamentMarketForTeam: string;
    creating: string;
    deadline: string;
    deadlineMinimum: string;
    description: string;
    emptyDescription: string;
    emptyTitle: string;
    noMarketsForGame: string;
    noMarketsForLeague: string;
    noMarketsForTeam: string;
    positiveTeam: string;
    predictionMarkets: string;
    selectTeam: string;
    selectTeamPlaceholder: string;
    selectTournament: string;
    selectTournamentPlaceholder: string;
    teamTournamentDescription: string;
    teamTournamentTitle: string;
    title: string;
    tournamentDescription: string;
    tournamentTitle: string;
    updatingMarkets: string;
  };
  nav: {
    baseball: string;
    basketball: string;
    f1: string;
    handball: string;
    hockey: string;
    mma: string;
    nfl: string;
    rugby: string;
    soccer: string;
    volleyball: string;
  };
  noWalletLinks: {
    installMetaMask: string;
    installPhantom: string;
    noWallet: string;
  };
  pageDescription: {
    connect: string;
    verify: string;
  };
  pageTitle: {
    connect: string;
    verify: string;
  };
  socialLogin: {
    dividerText: string;
  };
  sportPredictionCard: {
    claim: string;
    claimed: string;
    claiming: string;
    marketResolved: string;
    predicted: string;
    refund: string;
    staked: string;
    viewGameDetails: string;
    yourPrediction: string;
  };
  status: {
    abandoned: string;
    active: string;
    cancelled: string;
    locked: string;
    resolved: string;
  };
  tabLabels: {
    ethereum: string;
    solana: string;
  };
  verificationSection: {
    connectedWalletLabel: string;
    ethereumChainLabel: string;
    signInEthereumDescription: string;
    signInEthereumTitle: string;
    signInSolanaDescription: string;
    signInSolanaTitle: string;
    signMessageButton: string;
    signingButton: string;
    solanaChainLabel: string;
    useDifferentWallet: string;
  };
  wallet: {
    copyAddress: string;
    dealer: string;
    favorites: string;
    portfolio: string;
    profile: string;
    settings: string;
    statusConnected: string;
    statusDisconnected: string;
    statusVerified: string;
  };
  walletBrowserAutoConnect: {
    description: string;
    title: string;
  };
  walletNames: {
    phantom: string;
    solflare: string;
  };
  walletStatus: {
    available: string;
    notAvailable: string;
  };
  writings: {
    back: string;
    errorLoading: string;
    loadingArticle: string;
    readOnMedium: string;
    title: string;
  };
}

export const DEFAULT_HEAVYMATH_TEXTS: HeavymathTexts = {
  browserCompatibility: {
    extensionsNotSupported: 'Solana wallets require browser extension support',
    useChromeForSolana:
      'Please use Chrome, Firefox, or Edge to connect Solana wallets',
  },
  buttons: {
    disconnect: 'Disconnect',
  },
  common: {
    loading: 'Loading...',
    pendingEllipsis: '...',
  },
  dashboard: {
    nftsHasPermissions: 'Active',
    nftsNoPermissions: 'No Permissions',
    nftsTitle: 'Your Dealer NFTs',
    nftsTokenId: 'Token #{id}',
  },
  dealer: {
    accessRequired: 'Dealer access required',
    accessRequiredDescription: 'You need a Dealer NFT to open this page.',
    browseSports: 'Browse sports to create markets',
    getDealerNft: 'Get a Dealer NFT',
    marketCountOne: '{count} market',
    marketCountOther: '{count} markets',
    marketsBySport: 'Markets by Sport',
    noPermission:
      'Your Dealer NFT does not have permission for this sport. Contact the admin to grant permissions.',
    noSportsMarkets: 'No sports markets yet',
    selectNFT: 'Dealer NFT',
    tokenLabel: 'Token #{id}',
  },
  discussion: {
    closed: 'This discussion is closed.',
    commentDeleted: 'deleted',
    delete: 'Delete',
    loadMore: 'Load more comments',
    moderationError: 'Failed to post comment. Please try again.',
    noComments: 'No comments yet. Be the first to comment!',
    nothingToPreview: 'Nothing to preview',
    postComment: 'Write a comment... (Markdown supported)',
    preview: 'Preview',
    reply: 'Reply',
    replyingTo: 'Replying to',
    signInToComment: 'Connect and sign in with your wallet to comment.',
    timeDaysAgo: '{count}d ago',
    timeHoursAgo: '{count}h ago',
    timeJustNow: 'just now',
    timeMinutesAgo: '{count}m ago',
    write: 'Write',
  },
  errors: {
    solanaNotSupported: 'Solana wallet connection coming soon',
    defaultSigningError: 'Failed to sign message. Please try again.',
    failedToConnect: 'Failed to connect wallet. Please try again.',
    signingCanceled: 'Signing was canceled. Please try again.',
  },
  fallbacks: {
    marketWithId: 'Market #{id}',
    teamWithId: 'Team #{id}',
    tournamentWithId: 'Tournament #{id}',
    unknownWallet: 'Unknown Wallet',
  },
  favorites: {
    add: 'Add to favorites',
    remove: 'Remove from favorites',
  },
  inlineCreateMarket: {
    condition: 'Condition:',
    descriptionSingle: '{team}{league} on {date}',
    descriptionVs: '{home} vs {away}{league} on {date}',
    doesNotScore: 'does not score {val}',
    doesNotWin: 'does not win',
    doesNotWinBy: 'does not win by {val}',
    drawsOrLoses: 'draws or loses',
    market: 'Market:',
    scoresAtLeast: 'scores at least {val}',
    scoresAtMost: 'scores at most {val}',
    scoresExactly: 'scores exactly {val}',
    scoresFewerThan: 'scores fewer than {val}',
    scoresMoreThan: 'scores more than {val}',
    titleOnDate: '{team} on {date}',
    titleScore: '{team} {phrase} against {other} on {date}',
    titleWinloss: '{team} {outcome} against {other} on {date}',
    wins: 'wins',
    winsByAtLeast: 'wins by at least {val}',
    winsByAtMost: 'wins by at most {val}',
    winsByExactly: 'wins by exactly {val}',
    winsByFewerThan: 'wins by fewer than {val}',
    winsByMoreThan: 'wins by more than {val}',
    winsOrDraws: 'wins or draws',
  },
  market: {
    conditionAbsolute: 'Absolute',
    conditionConditionType: 'Type',
    conditionDoesNotWin: 'Does not win',
    conditionDrawOrLose: 'Draw or Lose',
    conditionExpectation: 'Expectation',
    conditionMatchScore: 'Match Score',
    conditionOperator: 'Operator',
    conditionOutcome: 'Outcome',
    conditionRelative: 'Relative',
    conditionScoreType: 'Score Type',
    conditionValue: 'Value',
    conditionWin: 'Win',
    conditionWinLoss: 'Win/Loss',
    conditionWinOrDraw: 'Win or Draw',
    conditionWins: 'Wins',
    conditionScore: 'Score',
    conditionTournament: 'Tournament',
    dealer: 'Dealer',
    openForPredictions: 'Open for predictions',
  },
  markets: {
    create: 'Create',
    createMarket: 'Create Market',
    createTournamentMarket: 'Create Tournament Market',
    createTournamentMarketForTeam: 'Tournament Market for {team}',
    creating: 'Creating...',
    deadline: 'Deadline',
    deadlineMinimum: 'Deadline must be at least 24 hours from now',
    description: 'Description',
    emptyDescription: 'There are no prediction markets to show yet.',
    emptyTitle: 'No markets found',
    noMarketsForGame: 'No prediction markets for this game yet.',
    noMarketsForLeague: 'No prediction markets for this league yet.',
    noMarketsForTeam: 'No prediction markets for this team yet.',
    positiveTeam: 'Team',
    predictionMarkets: 'Prediction Markets',
    selectTeam: 'Select Team',
    selectTeamPlaceholder: '-- Select a team --',
    selectTournament: 'Select Tournament',
    selectTournamentPlaceholder: '-- Select a tournament --',
    teamTournamentDescription: '{tournament} {season} - {team} {verb}',
    teamTournamentTitle: '{team} {verb} {season} {tournament}',
    title: 'Title',
    tournamentDescription: '{league} {season} - {team} {verb}',
    tournamentTitle: '{team} {verb} {season} {league}',
    updatingMarkets: 'Updating prediction markets...',
  },
  nav: {
    baseball: 'Baseball',
    basketball: 'Basketball',
    f1: 'Formula 1',
    handball: 'Handball',
    hockey: 'Hockey',
    mma: 'MMA',
    nfl: 'NFL',
    rugby: 'Rugby',
    soccer: 'Soccer',
    volleyball: 'Volleyball',
  },
  noWalletLinks: {
    installMetaMask: 'Install MetaMask',
    installPhantom: 'Install Phantom',
    noWallet: "Don't have a wallet?",
  },
  pageDescription: {
    connect: 'Choose your preferred wallet to connect',
    verify: 'Sign the message to authenticate your identity',
  },
  pageTitle: {
    connect: 'Connect Your Wallet',
    verify: 'Verify Your Wallet',
  },
  socialLogin: {
    dividerText: 'OR',
  },
  sportPredictionCard: {
    claim: 'Claim',
    claimed: 'Claimed',
    claiming: 'Claiming...',
    marketResolved: 'Market Resolved',
    predicted: 'Predicted:',
    refund: 'Refund',
    staked: 'Staked:',
    viewGameDetails: 'View game details',
    yourPrediction: 'Your prediction:',
  },
  status: {
    abandoned: 'Abandoned',
    active: 'Active - Accepting Predictions',
    cancelled: 'Cancelled',
    locked: 'Locked - Awaiting Resolution',
    resolved: 'Resolved',
  },
  tabLabels: {
    ethereum: 'Ethereum',
    solana: 'Solana',
  },
  verificationSection: {
    connectedWalletLabel: 'Connected wallet:',
    ethereumChainLabel: 'Ethereum',
    signInEthereumDescription:
      "You'll be asked to sign a message to prove ownership of your wallet. This is gasless and secure.",
    signInEthereumTitle: 'Sign-In with Ethereum',
    signInSolanaDescription:
      "You'll be asked to sign a message to prove ownership of your wallet. This is gasless and secure.",
    signInSolanaTitle: 'Sign-In with Solana',
    signMessageButton: 'Sign Message',
    signingButton: 'Signing...',
    solanaChainLabel: 'Solana',
    useDifferentWallet: 'Use a different wallet',
  },
  wallet: {
    copyAddress: 'Copy Address',
    dealer: 'Dealer',
    favorites: 'Favorites',
    portfolio: 'Portfolio',
    profile: 'Profile',
    settings: 'Settings',
    statusConnected: 'Connected',
    statusDisconnected: 'Disconnected',
    statusVerified: 'Verified',
  },
  walletBrowserAutoConnect: {
    description:
      'We detected you are using a wallet browser. Automatically connecting...',
    title: 'Connecting to your wallet...',
  },
  walletNames: {
    phantom: 'Phantom',
    solflare: 'Solflare',
  },
  walletStatus: {
    available: 'Available',
    notAvailable: 'Not Available',
  },
  writings: {
    back: 'Back',
    errorLoading: 'Could not load article',
    loadingArticle: 'Loading article...',
    readOnMedium: 'Read on Medium',
    title: 'Writings',
  },
};

/** Fill `{name}` placeholders in a text. */
export function fill(
  text: string,
  values: Record<string, string | number>
): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

/** Picks the `<key>One` or `<key>Other` text for a count, filling `{count}`. */
export function plural(
  count: number,
  one: string,
  other: string,
  values: Record<string, string | number> = {}
): string {
  return fill(count === 1 ? one : other, { ...values, count });
}

/** Deep partial, for overriding some texts of some groups. */
export type HeavymathTextsOverride = {
  [G in keyof HeavymathTexts]?: Partial<HeavymathTexts[G]>;
};

export function mergeTexts(
  overrides: HeavymathTextsOverride | undefined
): HeavymathTexts {
  if (!overrides) return DEFAULT_HEAVYMATH_TEXTS;
  const merged = { ...DEFAULT_HEAVYMATH_TEXTS } as Record<string, object>;
  for (const [group, values] of Object.entries(overrides)) {
    merged[group] = {
      ...(DEFAULT_HEAVYMATH_TEXTS as unknown as Record<string, object>)[group],
      ...values,
    };
  }
  return merged as unknown as HeavymathTexts;
}
