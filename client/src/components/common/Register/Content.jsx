/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

import isEmail from 'validator/lib/isEmail';
import React, { useCallback, useEffect, useMemo } from 'react';
import classNames from 'classnames';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Form, Grid, Header, Message } from 'semantic-ui-react';
import { Link } from 'react-router';
import { useDidUpdate, usePrevious, useToggle } from '../../../lib/hooks';
import { Input } from '../../../lib/custom-ui';

import selectors from '../../../selectors';
import entryActions from '../../../entry-actions';
import { useForm, useNestedRef } from '../../../hooks';
import { isUsername } from '../../../utils/validator';

import logo from '../../../assets/images/logo.png';

import styles from '../Login/Content.module.scss';

const createMessage = (error) => {
  if (!error) {
    return error;
  }

  switch (error.message) {
    case 'Email already in use':
      return {
        type: 'error',
        content: 'common.emailAlreadyInUse',
      };
    case 'Username already in use':
      return {
        type: 'error',
        content: 'common.usernameAlreadyInUse',
      };
    case 'Failed to fetch':
      return {
        type: 'warning',
        content: 'common.noInternetConnection',
      };
    case 'Network request failed':
      return {
        type: 'warning',
        content: 'common.serverConnectionFailed',
      };
    default:
      return {
        type: 'warning',
        content: 'common.unknownError',
      };
  }
};

const Content = React.memo(() => {
  const bootstrap = useSelector(selectors.selectBootstrap);

  const {
    data: defaultData,
    isSubmitting,
    error,
  } = useSelector(selectors.selectRegisterForm);

  const dispatch = useDispatch();
  const [t] = useTranslation();
  const wasSubmitting = usePrevious(isSubmitting);

  const [data, handleFieldChange, setData] = useForm(() => ({
    email: '',
    password: '',
    name: '',
    username: '',
    ...defaultData,
  }));

  const message = useMemo(() => createMessage(error), [error]);
  const [focusPasswordFieldState, focusPasswordField] = useToggle();

  const [emailFieldRef, handleEmailFieldRef] = useNestedRef('inputRef');
  const [passwordFieldRef, handlePasswordFieldRef] = useNestedRef('inputRef');
  const [nameFieldRef, handleNameFieldRef] = useNestedRef('inputRef');

  const handleSubmit = useCallback(() => {
    const cleanData = {
      ...data,
      email: data.email.trim(),
      name: data.name.trim(),
      username: data.username.trim() || null,
    };

    if (!isEmail(cleanData.email)) {
      emailFieldRef.current.select();
      return;
    }

    if (!cleanData.name) {
      nameFieldRef.current.focus();
      return;
    }

    if (!cleanData.password) {
      passwordFieldRef.current.focus();
      return;
    }

    if (cleanData.username && !isUsername(cleanData.username)) {
      return;
    }

    dispatch(entryActions.register(cleanData));
  }, [dispatch, data, emailFieldRef, passwordFieldRef, nameFieldRef]);

  const handleMessageDismiss = useCallback(() => {
    dispatch(entryActions.clearRegisterError());
  }, [dispatch]);

  useEffect(() => {
    emailFieldRef.current.focus();
  }, [emailFieldRef]);

  useDidUpdate(() => {
    if (wasSubmitting && !isSubmitting && error) {
      switch (error.message) {
        case 'Email already in use':
          emailFieldRef.current.select();
          break;
        case 'Username already in use':
          break;
        default:
      }
    }
  }, [isSubmitting, wasSubmitting, error]);

  useDidUpdate(() => {
    passwordFieldRef.current.focus();
  }, [focusPasswordFieldState]);

  return (
    <div className={classNames(styles.wrapper, styles.fullHeight)}>
      <Grid verticalAlign="middle" className={styles.grid}>
        <Grid.Column computer={6} tablet={16} mobile={16} className={styles.gridItem}>
          <div className={styles.login}>
            <div className={styles.form}>
              <div className={styles.logoWrapper}>
                <img src={logo} alt="" className={styles.logo} />
              </div>
              <Header
                as="h1"
                textAlign="center"
                content={bootstrap.instanceName || 'PLANKA'}
                className={styles.formTitle}
              />
              <Header
                as="h2"
                textAlign="center"
                content={t('common.signUp', {
                  context: 'title',
                })}
                className={styles.formSubtitle}
              />
              {message && (
                <Message
                  {...{
                    [message.type]: true,
                  }}
                  visible
                  content={t(message.content)}
                  onDismiss={handleMessageDismiss}
                />
              )}
              <Form size="large" onSubmit={handleSubmit}>
                <div className={styles.inputWrapper}>
                  <div className={styles.inputLabel}>{t('common.email')}</div>
                  <Input
                    fluid
                    ref={handleEmailFieldRef}
                    name="email"
                    value={data.email}
                    maxLength={256}
                    readOnly={isSubmitting}
                    className={styles.input}
                    onChange={handleFieldChange}
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <div className={styles.inputLabel}>{t('common.name')}</div>
                  <Input
                    fluid
                    ref={handleNameFieldRef}
                    name="name"
                    value={data.name}
                    maxLength={128}
                    readOnly={isSubmitting}
                    className={styles.input}
                    onChange={handleFieldChange}
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <div className={styles.inputLabel}>{t('common.username')} ({t('common.optional')})</div>
                  <Input
                    fluid
                    name="username"
                    value={data.username}
                    maxLength={32}
                    readOnly={isSubmitting}
                    className={styles.input}
                    onChange={handleFieldChange}
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <div className={styles.inputLabel}>{t('common.password')}</div>
                  <Input.Password
                    fluid
                    ref={handlePasswordFieldRef}
                    name="password"
                    value={data.password}
                    maxLength={256}
                    readOnly={isSubmitting}
                    className={styles.input}
                    onChange={handleFieldChange}
                  />
                </div>
                <Form.Button
                  fluid
                  primary
                  icon="right arrow"
                  labelPosition="right"
                  content={t('action.signUp')}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                />
              </Form>
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <Link to="/login" style={{ color: '#4183c4' }}>
                  {t('common.alreadyHaveAccount')}
                </Link>
              </div>
            </div>
          </div>
        </Grid.Column>
        <Grid.Column
          computer={10}
          only="computer"
          className={classNames(styles.gridItem, styles.cover)}
        >
          <div className={styles.coverOverlay} />
        </Grid.Column>
      </Grid>
    </div>
  );
});

export default Content;
