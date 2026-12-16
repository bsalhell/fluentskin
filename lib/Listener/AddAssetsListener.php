<?php

declare(strict_types=1);

namespace OCA\FluentSkin\Listener;

use OCA\FluentSkin\AppInfo\Application;
use OCP\EventDispatcher\Event;
use OCP\AppFramework\Services\IInitialState;
use OCP\EventDispatcher\IEventListener;
use OCP\IConfig;
use OCP\IUserSession;
use OCP\Util;

/**
 * @template-implements IEventListener<Event>
 */
class AddAssetsListener implements IEventListener {
	private static bool $added = false;

	public function __construct(
		private IInitialState $initialState,
		private IConfig $config,
		private IUserSession $userSession,
	) {
	}

	public function handle(Event $event): void {
		if (self::$added) {
			return;
		}
		self::$added = true;
		Util::addStyle(Application::APP_ID, 'fluent');
		// Home page: the script only acts on /apps/dashboard and hides itself elsewhere
		Util::addStyle(Application::APP_ID, 'home');
		Util::addScript(Application::APP_ID, 'home', 'core');
		// The user's saved Home grid (widget positions and sizes)
		$user = $this->userSession->getUser();
		if ($user !== null) {
			$this->initialState->provideInitialState('home_grid',
				$this->config->getUserValue($user->getUID(), Application::APP_ID, PreferenceListener::KEY, ''));
			// Their own app shortcuts in the top bar
			$this->initialState->provideInitialState('header_pins',
				$this->config->getUserValue($user->getUID(), Application::APP_ID, PreferenceListener::PINS, ''));
			Util::addScript(Application::APP_ID, 'shortcuts', 'core');
		}
		// Files: files made from the "New" menu open in a new tab
		Util::addScript(Application::APP_ID, 'newtab', 'core');
	}
}
