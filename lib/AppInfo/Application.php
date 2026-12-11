<?php

declare(strict_types=1);

namespace OCA\FluentSkin\AppInfo;

use OCA\FluentSkin\Listener\AddAssetsListener;
use OCA\FluentSkin\Listener\PreferenceListener;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\AppFramework\Http\Events\BeforeLoginTemplateRenderedEvent;
use OCP\AppFramework\Http\Events\BeforeTemplateRenderedEvent;
use OCP\Config\BeforePreferenceDeletedEvent;
use OCP\Config\BeforePreferenceSetEvent;

class Application extends App implements IBootstrap {
	public const APP_ID = 'fluentskin';

	public function __construct() {
		parent::__construct(self::APP_ID);
	}

	public function register(IRegistrationContext $context): void {
		$context->registerEventListener(BeforeTemplateRenderedEvent::class, AddAssetsListener::class);
		$context->registerEventListener(BeforeLoginTemplateRenderedEvent::class, AddAssetsListener::class);
		// Home grid positions are saved as a user preference
		$context->registerEventListener(BeforePreferenceSetEvent::class, PreferenceListener::class);
		$context->registerEventListener(BeforePreferenceDeletedEvent::class, PreferenceListener::class);
	}

	public function boot(IBootContext $context): void {
	}
}
