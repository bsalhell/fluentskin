<?php

declare(strict_types=1);

namespace OCA\FluentSkin\Listener;

use OCA\FluentSkin\AppInfo\Application;
use OCP\Config\BeforePreferenceDeletedEvent;
use OCP\Config\BeforePreferenceSetEvent;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;

/**
 * Lets a user save their own Home grid through Nextcloud's standard
 * preferences API (/ocs/v2.php/apps/provisioning_api/api/v1/config/users/fluentskin/home_grid).
 * Only these keys (home_grid, header_pins) are allowed, and only as small JSON documents.
 *
 * @template-implements IEventListener<Event>
 */
class PreferenceListener implements IEventListener {
	public const KEY = 'home_grid';
	/** The apps a user pinned next to the app launcher (JSON list of app ids) */
	public const PINS = 'header_pins';

	public function handle(Event $event): void {
		if (!($event instanceof BeforePreferenceSetEvent) && !($event instanceof BeforePreferenceDeletedEvent)) {
			return;
		}
		if ($event->getAppId() !== Application::APP_ID || !in_array($event->getConfigKey(), [self::KEY, self::PINS], true)) {
			return;
		}
		if ($event instanceof BeforePreferenceSetEvent) {
			$value = $event->getConfigValue();
			if (strlen($value) > 100000 || !is_array(json_decode($value, true))) {
				return;
			}
		}
		$event->setValid(true);
	}
}
