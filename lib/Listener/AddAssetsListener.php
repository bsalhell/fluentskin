<?php

declare(strict_types=1);

namespace OCA\FluentSkin\Listener;

use OCA\FluentSkin\AppInfo\Application;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/**
 * @template-implements IEventListener<Event>
 */
class AddAssetsListener implements IEventListener {
	private static bool $added = false;

	public function handle(Event $event): void {
		if (self::$added) {
			return;
		}
		self::$added = true;
		Util::addStyle(Application::APP_ID, 'fluent');
		// Home page: the script only acts on /apps/dashboard and hides itself elsewhere
		Util::addStyle(Application::APP_ID, 'home');
		Util::addScript(Application::APP_ID, 'home', 'core');
		// Files: files made from the "New" menu open in a new tab
		Util::addScript(Application::APP_ID, 'newtab', 'core');
	}
}
